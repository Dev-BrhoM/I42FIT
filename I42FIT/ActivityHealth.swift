import CoreLocation
import HealthKit

@MainActor
final class ActivityHealth {
    struct State: Encodable {
        let available: Bool
        var enabled = false
        var canSaveWorkouts = false
        var requesting = false
        var reading = false
        var lastExport: String?
        var days: [Day] = []
    }

    struct Day: Encodable {
        let date: String
        var steps: Int?
        var kcal: Int?
    }

    private static let preference = "i42.health.enabled"
    private let store = HKHealthStore()
    private let workoutType = HKObjectType.workoutType()
    private let routeType = HKSeriesType.workoutRoute()
    private let stepType = HKQuantityType(.stepCount)
    private let energyType = HKQuantityType(.activeEnergyBurned)
    private let walkingDistance = HKQuantityType(.distanceWalkingRunning)
    private let cyclingDistance = HKQuantityType(.distanceCycling)
    private var healthRefresh: Task<Void, Never>?
    private var refreshPending = false
    private var monitoring = false
    private var observers: [HKObserverQuery] = []
    private(set) var state = State(available: HKHealthStore.isHealthDataAvailable())
    var onChange: (() -> Void)?

    init() {
        state.enabled = state.available && UserDefaults.standard.bool(forKey: Self.preference)
    }

    func connect() async {
        guard state.available, !state.requesting else { return }
        state.requesting = true
        state.lastExport = nil
        onChange?()
        do {
            try await store.requestAuthorization(
                toShare: [workoutType, routeType, walkingDistance, cyclingDistance],
                read: [stepType, energyType, workoutType, routeType]
            )
            state.enabled = true
            UserDefaults.standard.set(true, forKey: Self.preference)
        } catch {
            state.lastExport = "healthRequestFailed"
        }
        state.requesting = false
        refresh()
    }

    func disconnect() {
        guard !state.requesting else { return }
        UserDefaults.standard.removeObject(forKey: Self.preference)
        state = State(available: state.available)
        healthRefresh?.cancel()
        healthRefresh = nil
        refreshPending = false
        refresh()
    }

    func setMonitoring(_ enabled: Bool) {
        monitoring = enabled
        updateObservers()
    }

    private func updateObservers() {
        guard monitoring, state.enabled else {
            observers.forEach(store.stop)
            observers.removeAll()
            return
        }
        guard observers.isEmpty else { return }
        observers = [stepType, energyType].map { type in
            let query = HKObserverQuery(sampleType: type, predicate: nil) { [weak self] _, complete, error in
                Task { @MainActor in
                    defer { complete() }
                    guard let self, self.monitoring, self.state.enabled, error == nil else { return }
                    self.refresh()
                }
            }
            store.execute(query)
            return query
        }
    }

    func refresh() {
        updateObservers()
        state.canSaveWorkouts = state.enabled && canWrite(workoutType)
        guard healthRefresh == nil else {
            refreshPending = true
            return
        }
        state.reading = state.enabled
        onChange?()
        guard state.enabled else { return }
        healthRefresh = Task { [weak self] in
            guard let self else { return }
            let calendar = Calendar(identifier: .gregorian)
            let today = calendar.startOfDay(for: Date())
            async let stepSums = dailySums(stepType, unit: .count(), from: today, calendar: calendar)
            async let energySums = dailySums(energyType, unit: .kilocalorie(), from: today, calendar: calendar)
            let (steps, kcal) = await (stepSums, energySums)
            guard !Task.isCancelled, state.enabled else { return }
            state.days = Set(steps.keys).union(kcal.keys).sorted(by: >).map {
                Day(date: $0, steps: steps[$0], kcal: kcal[$0])
            }
            state.reading = false
            healthRefresh = nil
            onChange?()
            if refreshPending {
                refreshPending = false
                refresh()
            }
        }
    }

    func export(_ activity: Workout, route: [CLLocation]) async {
        guard state.enabled, activity.seconds > 0 else { return }
        guard canWrite(workoutType) else {
            state.canSaveWorkouts = false
            state.lastExport = "healthWorkoutDenied"
            onChange?()
            return
        }

        let types: [String: HKWorkoutActivityType] = [
            "walk": .walking, "run": .running, "hike": .hiking, "bike": .cycling,
            "strength": .traditionalStrengthTraining
        ]
        let configuration = HKWorkoutConfiguration()
        configuration.activityType = types[activity.kind] ?? .other
        configuration.locationType = route.isEmpty ? .unknown : .outdoor
        let builder = HKWorkoutBuilder(healthStore: store, configuration: configuration, device: .local())
        let start = Date(timeIntervalSince1970: activity.started / 1000)
        let end = start.addingTimeInterval(activity.seconds)
        let trackRoute = route.count > 1
        let metadata: [String: Any] = [
            HKMetadataKeySyncIdentifier: activity.id,
            HKMetadataKeySyncVersion: 1,
            "com.i42fit.activity.kind": activity.kind
        ]
        var status = "healthExported"

        do {
            try await builder.beginCollection(at: start)
            try await builder.addMetadata(metadata)
            if activity.meters > 0 {
                let distanceType = activity.kind == "bike" ? cyclingDistance : walkingDistance
                if canWrite(distanceType) {
                    let distance = HKQuantity(unit: .meter(), doubleValue: activity.meters)
                    do {
                        try await builder.addSamples([
                            HKQuantitySample(type: distanceType, quantity: distance, start: start, end: end)
                        ])
                    } catch {
                        status = "healthExportPartial"
                    }
                } else {
                    status = "healthExportPartial"
                }
            }
            try await builder.endCollection(at: end)
            guard let workout = try await builder.finishWorkout() else {
                if state.enabled {
                    state.lastExport = "healthExportFailed"
                    onChange?()
                }
                return
            }
            if trackRoute {
                if canWrite(routeType) {
                    let routeBuilder = HKWorkoutRouteBuilder(healthStore: store, device: .local())
                    do {
                        try await routeBuilder.insertRouteData(route)
                        _ = try await routeBuilder.finishRoute(
                            with: workout, metadata: [HKMetadataKeySyncIdentifier: activity.id + "-route", HKMetadataKeySyncVersion: 1]
                        )
                    } catch {
                        status = "healthExportPartial"
                    }
                } else {
                    status = "healthExportPartial"
                }
            }
        } catch {
            builder.discardWorkout()
            status = "healthExportFailed"
        }
        guard state.enabled else { return }
        state.lastExport = status
        refresh()
    }

    private func dailySums(_ type: HKQuantityType, unit: HKUnit, from today: Date, calendar: Calendar) async -> [String: Int] {
        guard let start = calendar.date(byAdding: .day, value: -13, to: today) else { return [:] }
        let predicate = HKQuery.predicateForSamples(withStart: start, end: nil, options: .strictStartDate)
        let descriptor = HKStatisticsCollectionQueryDescriptor(
            predicate: .quantitySample(type: type, predicate: predicate), options: .cumulativeSum,
            anchorDate: today, intervalComponents: DateComponents(day: 1)
        )
        guard let collection = try? await descriptor.result(for: store) else { return [:] }
        var sums: [String: Int] = [:]
        collection.enumerateStatistics(from: start, to: Date()) { stats, _ in
            guard let value = stats.sumQuantity()?.doubleValue(for: unit), value.isFinite, value >= 0 else { return }
            let parts = calendar.dateComponents([.year, .month, .day], from: stats.startDate)
            guard let year = parts.year, let month = parts.month, let day = parts.day else { return }
            sums[String(format: "%04d-%02d-%02d", year, month, day)] = Int(value.rounded())
        }
        return sums
    }

    private func canWrite(_ type: HKObjectType) -> Bool {
        store.authorizationStatus(for: type) == .sharingAuthorized
    }
}
