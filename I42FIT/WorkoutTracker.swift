import CoreLocation
import CoreMotion
import Foundation

struct Workout: Codable {
    var id = UUID().uuidString
    let kind: String
    var started = Date().timeIntervalSince1970 * 1000
    var seconds = 0.0
    var meters = 0.0
    var steps: Int?
    var paths: [[[Double]]] = []
    var splits: [Double]?
    var distanceSamples: [[Double]]?
    var description: String?
    var heartRate: Int?
    var heartRateAt: Double?
    var averageHeartRate: Int?
    var maxHeartRate: Int?
    var heartSamples: Int?
    var heartSum: Int?


    enum CodingKeys: String, CodingKey {
        case id, kind, started, seconds, meters, steps, paths
        case splits, distanceSamples, description, heartRate, heartRateAt, averageHeartRate, maxHeartRate, heartSamples, heartSum
    }
}

struct TrackingState: Codable {
    var current: Workout?
    var completed: Workout?
    var status = "nativeReady"
}

@MainActor
final class WorkoutTracker: NSObject, @preconcurrency CLLocationManagerDelegate {
    private let location = CLLocationManager()
    private let pedometer = CMPedometer()
    private var previousPoint: CLLocation?
    private var latestFix: Date?
    private var pendingWorkout: (kind: String, description: String?)?
    private var locationRecording = false
    private var finishing = false
    private var routeLocations: [CLLocation] = []
    private var lastHeartWrite = Date.distantPast
    private let file: URL
    private(set) var state = TrackingState()
    var onChange: (() -> Void)?
    var onComplete: ((Workout, [CLLocation]) -> Void)?

    override init() {
        file = URL.applicationSupportDirectory.appending(path: "I42FIT-tracking.json")
        super.init()
        if let data = try? Data(contentsOf: file),
           let restored = try? JSONDecoder().decode(TrackingState.self, from: data) {
            state = restored
            if let interrupted = restored.current {
                state.current = nil
                state.completed = interrupted
                state.status = "nativeInterrupted"
                persist()
            }
        }
        location.delegate = self
        location.desiredAccuracy = kCLLocationAccuracyBest
        location.distanceFilter = 4
        location.pausesLocationUpdatesAutomatically = false
        location.showsBackgroundLocationIndicator = true
    }

    func start(_ kind: String, useGPS: Bool, description rawDescription: String?) {
        guard ["walk", "run", "hike", "bike", "padel", "strength"].contains(kind),
              state.current == nil, state.completed == nil, pendingWorkout == nil, !finishing else { return }
        let trimmed = rawDescription?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        let description = trimmed.isEmpty ? nil : String(trimmed.prefix(280))
        guard useGPS else {
            begin(kind, useGPS: false, description: description)
            return
        }
        switch location.authorizationStatus {
        case .notDetermined:
            pendingWorkout = (kind, description)
            location.requestWhenInUseAuthorization()
        case .authorizedAlways, .authorizedWhenInUse:
            begin(kind, useGPS: true, description: description)
        default:
            state.status = "nativeLocationDenied"
            onChange?()
        }
    }

    private func begin(_ kind: String, useGPS: Bool, description: String?) {
        var workout = Workout(kind: kind)
        workout.description = description
        state.current = workout
        locationRecording = useGPS
        state.status = useGPS ? "gpsWaiting" : "trackingNoGPS"
        previousPoint = nil
        latestFix = nil
        routeLocations.removeAll(keepingCapacity: true)
        lastHeartWrite = .distantPast
        if useGPS {
            location.activityType = kind == "bike" ? .otherNavigation : .fitness
            location.allowsBackgroundLocationUpdates = true
            location.startUpdatingLocation()
        }
        persist()
        if kind != "bike", CMPedometer.isStepCountingAvailable() {
            pedometer.startUpdates(from: Date(timeIntervalSince1970: workout.started / 1000)) { [weak self] data, _ in
                guard let steps = data?.numberOfSteps.intValue else { return }
                Task { @MainActor in
                    guard let self, var active = self.state.current, active.id == workout.id, !self.finishing else { return }
                    active.steps = max(active.steps ?? 0, steps)
                    active.seconds = max(0, Date().timeIntervalSince1970 - workout.started / 1000)
                    self.state.current = active
                    self.persist()
                }
            }
        }
    }

    func recordHeartRate(_ rate: Int) {
        guard var workout = state.current, !finishing else { return }
        let now = Date()
        let count = (workout.heartSamples ?? 0) + 1
        let sum = (workout.heartSum ?? 0) + rate
        workout.heartSamples = count
        workout.heartSum = sum
        workout.heartRate = rate
        workout.heartRateAt = now.timeIntervalSince1970 * 1000
        workout.averageHeartRate = Int((Double(sum) / Double(count)).rounded())
        workout.maxHeartRate = max(workout.maxHeartRate ?? 0, rate)
        state.current = workout
        if now.timeIntervalSince(lastHeartWrite) >= 4 {
            lastHeartWrite = now
            persist()
        }
    }

    func stop() {
        guard let workout = state.current, !finishing else { return }
        let end = Date()
        finishing = true
        if locationRecording {
            location.stopUpdatingLocation()
            location.allowsBackgroundLocationUpdates = false
            locationRecording = false
        }
        pedometer.stopUpdates()
        state.current?.seconds = max(0, end.timeIntervalSince1970 - workout.started / 1000)
        state.status = "nativeSaving"
        persist()
        guard workout.kind != "bike", CMPedometer.isStepCountingAvailable() else {
            complete(id: workout.id, steps: nil)
            return
        }
        pedometer.queryPedometerData(from: Date(timeIntervalSince1970: workout.started / 1000), to: end) { [weak self] data, _ in
            let steps = data?.numberOfSteps.intValue
            Task { @MainActor in self?.complete(id: workout.id, steps: steps) }
        }
        Task { @MainActor [weak self] in
            try? await Task.sleep(for: .seconds(8))
            self?.complete(id: workout.id, steps: nil)
        }
    }

    private func complete(id: String, steps: Int?) {
        guard var workout = state.current, workout.id == id, finishing else { return }
        if let steps { workout.steps = max(workout.steps ?? 0, steps) }
        state.current = nil
        state.completed = workout
        state.status = "saved"
        finishing = false
        let route = routeLocations
        routeLocations.removeAll()
        if persist() { onComplete?(workout, route) }
    }

    func acknowledge(_ id: String) {
        guard state.completed?.id == id else { return }
        let completed = state.completed
        state.completed = nil
        if !persist(notify: false) {
            state.completed = completed
            onChange?()
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        switch manager.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse:
            if let pendingWorkout {
                self.pendingWorkout = nil
                begin(pendingWorkout.kind, useGPS: true, description: pendingWorkout.description)
            }
        case .denied, .restricted:
            let requested = pendingWorkout != nil
            pendingWorkout = nil
            if locationRecording { stop() }
            if requested {
                state.status = "nativeLocationDenied"
                onChange?()
            }
        case .notDetermined: break
        @unknown default: break
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard locationRecording, var workout = state.current, !finishing else { return }
        let started = Date(timeIntervalSince1970: workout.started / 1000)
        var changed = false
        for fix in locations {
            guard routeLocations.count < 6000, fix.timestamp >= started,
                  (0...35).contains(fix.horizontalAccuracy),
                  CLLocationCoordinate2DIsValid(fix.coordinate) else { continue }
            if let latestFix, fix.timestamp <= latestFix { continue }
            let gap = latestFix.map { fix.timestamp.timeIntervalSince($0) > 60 } ?? true
            latestFix = fix.timestamp
            let point = [fix.coordinate.latitude, fix.coordinate.longitude].map { ($0 * 1_000_000).rounded() / 1_000_000 }
            if gap {
                workout.paths.append([point])
            } else if let previousPoint {
                let meters = fix.distance(from: previousPoint)
                let seconds = fix.timestamp.timeIntervalSince(previousPoint.timestamp)
                let noise = max(4, min(16, (fix.horizontalAccuracy + previousPoint.horizontalAccuracy) * 0.45))
                guard meters >= noise, seconds > 0, meters / seconds <= (workout.kind == "bike" ? 45 : 16) else { continue }
                workout.paths[workout.paths.count - 1].append(point)
                let endMeters = workout.meters + meters
                var splits = workout.splits ?? []
                var boundary = Double(splits.count + 1) * 1000
                while boundary <= endMeters {
                    let fraction = (boundary - workout.meters) / meters
                    let crossing = previousPoint.timestamp.timeIntervalSince(started) + seconds * fraction
                    splits.append(max(0, crossing - splits.reduce(0, +)))
                    boundary += 1000
                }
                workout.splits = splits
                workout.meters = endMeters
            }
            if workout.distanceSamples == nil { workout.distanceSamples = [] }
            workout.distanceSamples?.append([
                fix.timestamp.timeIntervalSince(started).rounded(), workout.meters.rounded(), point[0], point[1],
            ])
            previousPoint = fix
            routeLocations.append(fix)
            changed = true
        }
        if changed {
            workout.seconds = max(0, Date().timeIntervalSince(started))
            state.current = workout
            state.status = routeLocations.count >= 6000 ? "trackLimit" : "nativeTracking"
            persist()
        } else if routeLocations.isEmpty {
            state.status = "gpsWeak"
            onChange?()
        }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        guard locationRecording, state.current != nil, !finishing else { return }
        state.status = "gpsUnavailable"
        onChange?()
    }

    @discardableResult
    private func persist(notify: Bool = true) -> Bool {
        do {
            try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try JSONEncoder().encode(state).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        } catch {
            state.status = "nativeSaveFailed"
            if notify { onChange?() }
            return false
        }
        if notify { onChange?() }
        return true
    }
}
