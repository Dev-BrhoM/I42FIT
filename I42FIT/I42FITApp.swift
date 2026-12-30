import AVFoundation
import Photos
import PhotosUI
import SafariServices
import SwiftUI
import UIKit
import UserNotifications
import WebKit

@main
struct I42FITApp: App {
    var body: some Scene {
        WindowGroup { WorkoutRootView() }
    }
}

private struct WorkoutRootView: View {
    @State private var theme: ColorScheme?
    @State private var top: UIColor?
    @Environment(\.colorScheme) private var systemScheme

    var body: some View {
        WorkoutPage(onThemeChange: { theme = $0 }, onTopChange: { top = $0 })
            .ignoresSafeArea(.container, edges: [.bottom])
            .background(alignment: .top) {
                Color(top ?? appBackground(dark: (theme ?? systemScheme) == .dark))
                    .animation(.easeOut(duration: 0.2), value: top)
                    .ignoresSafeArea(.container, edges: [.top])
            }
            // The clock and battery stay readable on the colour behind them, whatever the page's theme.
            .preferredColorScheme(top.map { $0.isDark ? .dark : .light } ?? theme)
    }
}

private func appBackground(dark: Bool) -> UIColor {
    dark ? UIColor(red: 16 / 255, green: 14 / 255, blue: 32 / 255, alpha: 1)
         : UIColor(red: 248 / 255, green: 248 / 255, blue: 253 / 255, alpha: 1)
}

private extension UIColor {
    var isDark: Bool {
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0
        getRed(&red, green: &green, blue: &blue, alpha: nil)
        return 0.299 * red + 0.587 * green + 0.114 * blue < 0.55
    }
}

struct WorkoutPage: UIViewControllerRepresentable {
    let onThemeChange: (ColorScheme?) -> Void
    let onTopChange: (UIColor) -> Void

    func makeUIViewController(context: Context) -> WorkoutPageController { WorkoutPageController() }
    func updateUIViewController(_ controller: WorkoutPageController, context: Context) {
        controller.onThemeChange = onThemeChange
        controller.onTopChange = onTopChange
    }
}

@MainActor
final class WorkoutPageController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var onThemeChange: ((ColorScheme?) -> Void)?
    /// The page reports the colour at its top edge, so the status bar area matches it.
    var onTopChange: ((UIColor) -> Void)?

    private let tracker = WorkoutTracker()
    private let sensors = WorkoutSensors()
    private let health = ActivityHealth()
    private let meal = MealCapture()
    private let webDirectory = Bundle.main.resourceURL!.appending(path: "Web", directoryHint: .isDirectory)
    private var activityURL: URL { webDirectory.appending(path: "activity.html") }
    private var webView: WKWebView!
    private var displayedURL: URL?
    private var restUntil: Date?
    private let stepTap = UISelectionFeedbackGenerator()
    private let edgeTap = UIImpactFeedbackGenerator(style: .medium)
    private var mealPhotoRequest: (id: String, catalog: String)?

    override func loadView() {
        let configuration = WKWebViewConfiguration()
        // Background videos from the photo library play muted, inline and on loop.
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = .audio
        let relay = MessageRelay(self)
        configuration.userContentController.add(relay, name: "i42Workout")
        configuration.userContentController.add(relay, name: "i42VideoPreview")
        configuration.userContentController.add(relay, name: "i42Meal")
        configuration.userContentController.add(relay, name: "i42Theme")
        configuration.userContentController.add(relay, name: "i42Backup")
        configuration.userContentController.add(relay, name: "i42Rest")
        configuration.userContentController.add(relay, name: "i42Tick")
        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        // Match the app background while the page loads, instead of flashing black.
        webView.isOpaque = false
        webView.backgroundColor = UIColor { appBackground(dark: $0.userInterfaceStyle == .dark) }
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        UNUserNotificationCenter.current().delegate = self
        tracker.onChange = { [weak self] in self?.publishWorkout() }
        health.onChange = { [weak self] in self?.publishHealth() }
        meal.onUpdate = { [weak self] update in
            guard let self, self.isGym(self.webView.url) else { return }
            self.send(update, to: "i42MealUpdate")
        }
        tracker.onComplete = { [weak self] workout, route in
            guard let self else { return }
            Task { await self.health.export(workout, route: route) }
        }
        sensors.onChange = { [weak self] in self?.publishSensors() }
        sensors.onHeartRate = { [weak self] rate in self?.tracker.recordHeartRate(rate) }
        NotificationCenter.default.addObserver(self, selector: #selector(publish), name: UIApplication.didBecomeActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(publish), name: UIApplication.significantTimeChangeNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(pauseHealthMonitoring), name: UIApplication.didEnterBackgroundNotification, object: nil)
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-speech-check") {
            setbuf(stdout, nil)
            Task { await meal.checkRecordings() }
        }
        #endif
        load(tracker.state.current != nil || tracker.state.completed != nil
             ? activityURL : webDirectory.appending(path: "gym-app.html"))
    }

    private func load(_ url: URL) {
        webView.loadFileURL(url, allowingReadAccessTo: webDirectory)
    }

    private func isActivity(_ url: URL?) -> Bool {
        guard let url, url.isFileURL else { return false }
        return url.standardizedFileURL.path == activityURL.standardizedFileURL.path
    }

    private func isGym(_ url: URL?) -> Bool {
        guard let url, url.isFileURL else { return false }
        return url.standardizedFileURL.path == webDirectory.appending(path: "gym-app.html").standardizedFileURL.path
    }

    private func publishSensors() {
        guard canPublish else { return }
        send(sensors.state, to: "i42NativeSensors")
    }

    private var canPublish: Bool {
        UIApplication.shared.applicationState != .background && isActivity(displayedURL) && isActivity(webView.url)
    }

    /// Health totals also feed the Home screen, which lives on the gym page.
    private var canPublishHealth: Bool {
        let onAppPage = { (url: URL?) in self.isActivity(url) || self.isGym(url) }
        return UIApplication.shared.applicationState != .background && onAppPage(displayedURL) && onAppPage(webView.url)
    }

    @objc private func publish() {
        publishWorkout()
        publishSensors()
        let shouldMonitor = canPublishHealth
        health.setMonitoring(shouldMonitor)
        if shouldMonitor {
            publishHealth()
            health.refresh()
        }
    }

    @objc private func pauseHealthMonitoring() {
        health.setMonitoring(false)
        meal.interrupt()
    }

    private func publishHealth() {
        guard canPublishHealth else { return }
        send(health.state, to: "i42NativeHealth")
    }

    private func publishWorkout() {
        guard canPublish else { return }
        send(tracker.state, to: "i42NativeActivity")
    }

    private func send<T: Encodable>(_ value: T, to callback: String) {
        guard let data = try? JSONEncoder().encode(value),
              let payload = try? JSONSerialization.jsonObject(with: data) else { return }
        webView.callAsyncJavaScript(
            "window[callback]?.(state)", arguments: ["callback": callback, "state": payload],
            in: nil, in: .page, completionHandler: nil
        )
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let body = message.body as? [String: String] else { return }
        if message.name == "i42Theme" {
            guard isGym(message.frameInfo.request.url) || isActivity(message.frameInfo.request.url) else { return }
            switch body["theme"] {
            // The page keeps its own theme when the status bar changes style.
            case "dark": onThemeChange?(.dark); webView.overrideUserInterfaceStyle = .dark
            case "light": onThemeChange?(.light); webView.overrideUserInterfaceStyle = .light
            default: onThemeChange?(nil); webView.overrideUserInterfaceStyle = .unspecified
            }
            let parts = (body["top"] ?? "").split(separator: ",").compactMap { Double($0) }
            if parts.count == 3 {
                let color = UIColor(red: parts[0] / 255, green: parts[1] / 255, blue: parts[2] / 255, alpha: 1)
                onTopChange?(color)
                webView.underPageBackgroundColor = color
            }
            return
        }
        if message.name == "i42Tick" {
            guard isGym(message.frameInfo.request.url) else { return }
            // Turning the plate clicks under the finger, and knocks when it reaches its end.
            if body["kind"] == "edge" { edgeTap.impactOccurred() } else { stepTap.selectionChanged() }
            return
        }
        if message.name == "i42Rest" {
            guard isGym(message.frameInfo.request.url), isGym(webView.url) else { return }
            handleRest(body)
            return
        }
        if message.name == "i42Backup" {
            guard isGym(message.frameInfo.request.url), isGym(webView.url) else { return }
            shareBackup(body)
            return
        }
        if message.name == "i42Meal" {
            guard isGym(message.frameInfo.request.url), isGym(webView.url),
                  let id = body["id"], UUID(uuidString: id) != nil else { return }
            let catalog = String((body["catalog"] ?? "").prefix(1800))
            switch body["action"] {
            case "capturePhoto", "pickPhoto":
                pickMealPhoto(id: id, catalog: catalog, useCamera: body["action"] == "capturePhoto", arabic: body["lang"] != "en")
            case "text":
                guard let text = body["text"], !text.isEmpty, text.count <= 600 else { return }
                meal.analyze(id: id, text: text, image: nil, catalog: catalog)
            case "startVoice": meal.startVoice(id: id, arabic: body["lang"] != "en", product: body["purpose"] == "product")
            case "stopVoice": meal.stopVoice(id: id)
            case "cancel":
                if mealPhotoRequest?.id == id { mealPhotoRequest = nil }
                meal.cancel()
            default: break
            }
            return
        }
        if message.name == "i42VideoPreview" {
            let gymPage = webDirectory.appending(path: "gym-app.html").standardizedFileURL.path
            guard message.frameInfo.request.url?.standardizedFileURL.path == gymPage,
                  webView.url?.standardizedFileURL.path == gymPage,
                  presentedViewController == nil, let id = body["id"],
                  id.range(of: "^[A-Za-z0-9_-]{11}$", options: .regularExpression) != nil else { return }
            let start = min(max(Int(body["start"] ?? "") ?? 0, 0), 99_999)
            let player = VideoPreviewController(videoID: id, start: start, arabic: body["lang"] != "en")
            let navigation = VideoPreviewNavigationController(rootViewController: player)
            navigation.overrideUserInterfaceStyle = body["scheme"] == "dark" ? .dark : .light
            navigation.modalPresentationStyle = .fullScreen
            present(navigation, animated: true)
            return
        }
        guard message.name == "i42Workout", isActivity(message.frameInfo.request.url), isActivity(webView.url) else { return }
        switch body["action"] {
        case "shareRoute":
            guard presentedViewController == nil, let data = routeImageData(body),
                  let image = UIImage(data: data) else { return }
            let share = UIActivityViewController(activityItems: [image], applicationActivities: nil)
            share.popoverPresentationController?.sourceView = webView
            share.popoverPresentationController?.sourceRect = CGRect(x: webView.bounds.midX, y: webView.bounds.midY, width: 1, height: 1)
            present(share, animated: true)
        case "saveRoutePhoto":
            guard let id = body["id"], UInt(id) != nil else { return }
            guard let data = routeImageData(body), UIImage(data: data) != nil else {
                send(["id": id, "status": "routeExportFailed"], to: "i42RoutePhotoResult")
                return
            }
            Task { await saveRoutePhoto(data, id: id) }
        case "start": if let kind = body["kind"] { tracker.start(kind, useGPS: body["gps"] != "off", description: body["description"]) }
        case "stop": tracker.stop()
        case "snapshot": publish()
        case "healthConnect": Task { await health.connect() }
        case "healthDisconnect": health.disconnect()
        case "sensorScan": sensors.search()
        case "sensorSelect": if let id = body["id"] { sensors.select(id) }
        case "sensorDisconnect": sensors.disconnect()
        case "ack": if let id = body["id"] { tracker.acknowledge(id) }
        default: break
        }
    }

    private static let restNotification = "i42-rest"

    private func handleRest(_ body: [String: String]) {
        let center = UNUserNotificationCenter.current()
        switch body["action"] {
        case "start":
            guard let milliseconds = Double(body["until"] ?? "") else { return }
            let until = Date(timeIntervalSince1970: milliseconds / 1000)
            guard (1...3600).contains(until.timeIntervalSinceNow) else { return }
            restUntil = until
            center.removePendingNotificationRequests(withIdentifiers: [Self.restNotification])
            center.removeDeliveredNotifications(withIdentifiers: [Self.restNotification])
            let content = UNMutableNotificationContent()
            content.title = String((body["title"] ?? "I42FIT").prefix(80))
            content.body = String((body["body"] ?? "").prefix(160))
            content.sound = .default
            Task { await scheduleRest(content, until: until) }
        case "stop":
            restUntil = nil
            center.removePendingNotificationRequests(withIdentifiers: [Self.restNotification])
        case "finished":
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        default: break
        }
    }

    private func scheduleRest(_ content: UNMutableNotificationContent, until: Date) async {
        let center = UNUserNotificationCenter.current()
        // iOS only asks the first time; later calls return the saved choice.
        let allowed = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
        if isGym(webView.url) { send(["allowed": allowed], to: "i42RestAlerts") }
        // Rest may have been stopped, restarted or finished while the question was on screen.
        let seconds = until.timeIntervalSinceNow
        guard allowed, restUntil == until, seconds > 0 else { return }
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: seconds, repeats: false)
        try? await center.add(UNNotificationRequest(identifier: Self.restNotification, content: content, trigger: trigger))
        if restUntil == nil {
            center.removePendingNotificationRequests(withIdentifiers: [Self.restNotification])
        }
    }

    /// Opens the share sheet with the backup file, so it can be saved to Files or sent.
    private func shareBackup(_ body: [String: String]) {
        guard presentedViewController == nil, let json = body["json"], let date = body["date"],
              date.range(of: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$", options: .regularExpression) != nil else { return }
        let file = FileManager.default.temporaryDirectory.appendingPathComponent("I42FIT-backup-\(date).json")
        do {
            try Data(json.utf8).write(to: file, options: .atomic)
        } catch {
            showDialog(error.localizedDescription, cancellable: false) { _ in }
            return
        }
        let share = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        share.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: file) }
        share.popoverPresentationController?.sourceView = webView
        share.popoverPresentationController?.sourceRect = CGRect(x: webView.bounds.midX, y: webView.bounds.midY, width: 1, height: 1)
        present(share, animated: true)
    }

    // WKWebView ignores alert() and confirm() unless the app shows them itself.
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor () -> Void) {
        showDialog(message, cancellable: false) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor (Bool) -> Void) {
        showDialog(message, cancellable: true, completion: completionHandler)
    }

    private func showDialog(_ message: String, cancellable: Bool, completion: @escaping @MainActor (Bool) -> Void) {
        guard presentedViewController == nil, view.window != nil else { completion(false); return }
        // The page picks the language, so match the buttons to the message.
        let arabic = message.unicodeScalars.contains { (0x0600...0x06FF).contains($0.value) }
        let dialog = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        if cancellable {
            dialog.addAction(UIAlertAction(title: arabic ? "إلغاء" : "Cancel", style: .cancel) { _ in completion(false) })
        }
        dialog.addAction(UIAlertAction(title: arabic ? "موافق" : "OK", style: .default) { _ in completion(true) })
        present(dialog, animated: true)
    }

    private func routeImageData(_ body: [String: String]) -> Data? {
        guard let encoded = body["image"], encoded.utf8.count <= 3_000_000 else { return nil }
        return Data(base64Encoded: encoded)
    }

    private func saveRoutePhoto(_ data: Data, id: String) async {
        let current = PHPhotoLibrary.authorizationStatus(for: .addOnly)
        let access = current == .notDetermined ? await PHPhotoLibrary.requestAuthorization(for: .addOnly) : current
        guard access == .authorized || access == .limited else {
            send(["id": id, "status": "routePhotoAccess"], to: "i42RoutePhotoResult")
            return
        }
        do {
            try await PHPhotoLibrary.shared().performChanges {
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: data, options: nil)
            }
            send(["id": id, "status": "routePhotoSaved"], to: "i42RoutePhotoResult")
        } catch {
            send(["id": id, "status": "routeExportFailed"], to: "i42RoutePhotoResult")
        }
    }

    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        if !isGym(view.url) {
            mealPhotoRequest = nil
            meal.cancel()
        }
        displayedURL = view.url
        publish()
    }

    func webViewWebContentProcessDidTerminate(_ view: WKWebView) {
        load(displayedURL ?? activityURL)
    }

    func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url else { return .cancel }
        if url.isFileURL,
           url.standardizedFileURL.deletingLastPathComponent().path == webDirectory.standardizedFileURL.path,
           ["index.html", "gym-app.html", "activity.html", "privacy.html"].contains(url.lastPathComponent) {
            return .allow
        }
        if action.navigationType == .linkActivated, action.sourceFrame.isMainFrame,
           url.scheme == "mailto",
           action.sourceFrame.request.url?.isFileURL == true,
           action.sourceFrame.request.url?.standardizedFileURL.path == webDirectory.appending(path: "privacy.html").standardizedFileURL.path {
            _ = await UIApplication.shared.open(url)
            return .cancel
        }
        guard action.navigationType == .linkActivated, action.sourceFrame.isMainFrame,
              url.scheme == "https" else { return .cancel }
        if action.targetFrame == nil { return .allow }
        openExternalLink(url)
        return .cancel
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if action.targetFrame == nil, action.sourceFrame.isMainFrame,
           action.navigationType == .linkActivated, let url = action.request.url, url.scheme == "https" {
            openExternalLink(url)
        }
        return nil
    }

    private func openExternalLink(_ url: URL) {
        let videoHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]
        if let host = url.host?.lowercased(), videoHosts.contains(host) {
            guard presentedViewController == nil else { return }
            present(SFSafariViewController(url: url), animated: true)
        } else {
            UIApplication.shared.open(url)
        }
    }
}

extension WorkoutPageController: UNUserNotificationCenterDelegate {
    // While the app is open the timer is already on screen, so only play the sound.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                            withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.sound])
    }
}

extension WorkoutPageController: PHPickerViewControllerDelegate {
    private func pickMealPhoto(id: String, catalog: String, useCamera: Bool, arabic: Bool) {
        guard mealPhotoRequest == nil, presentedViewController == nil else {
            send(MealCapture.Update(id: id, status: "mealFailed"), to: "i42MealUpdate")
            return
        }
        mealPhotoRequest = (id, catalog)
        guard useCamera else {
            var configuration = PHPickerConfiguration()
            configuration.filter = .images
            configuration.selectionLimit = 1
            let picker = PHPickerViewController(configuration: configuration)
            picker.delegate = self
            present(picker, animated: true)
            return
        }
        Task { @MainActor [weak self] in
            let authorization = AVCaptureDevice.authorizationStatus(for: .video)
            let granted = authorization == .notDetermined
                ? await AVCaptureDevice.requestAccess(for: .video) : authorization == .authorized
            guard let self, self.mealPhotoRequest?.id == id else { return }
            guard granted else {
                self.completeMealPhoto(id: id, image: nil, status: "mealCameraDenied")
                return
            }
            let camera = MealCameraController(arabic: arabic) { [weak self] result in
                switch result {
                case .photo(let image): self?.completeMealPhoto(id: id, image: image)
                case .cancelled: self?.completeMealPhoto(id: id, image: nil, status: "mealPhotoCancelled")
                case .unavailable: self?.completeMealPhoto(id: id, image: nil, status: "mealCameraUnavailable")
                }
            }
            self.present(camera, animated: true)
        }
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        let id = mealPhotoRequest?.id
        picker.dismiss(animated: true) { [weak self] in
            guard let self, let id else { return }
            guard let provider = results.first?.itemProvider else {
                self.completeMealPhoto(id: id, image: nil, status: "mealPhotoCancelled")
                return
            }
            self.send(MealCapture.Update(id: id, status: "mealReadingPhoto"), to: "i42MealUpdate")
            provider.loadObject(ofClass: UIImage.self) { [weak self] object, _ in
                let image = object as? UIImage
                Task { @MainActor [weak self] in
                    self?.completeMealPhoto(id: id, image: image)
                }
            }
        }
    }

    private func completeMealPhoto(id: String, image: UIImage?, status: String = "mealFailed") {
        guard let request = mealPhotoRequest, request.id == id, isGym(webView.url) else { return }
        mealPhotoRequest = nil
        guard let image, image.size.width > 0, image.size.height > 0 else {
            send(MealCapture.Update(id: id, status: status), to: "i42MealUpdate")
            return
        }
        send(MealCapture.Update(id: id, status: "mealReadingPhoto"), to: "i42MealUpdate")
        let scale = min(1, 768 / max(image.size.width, image.size.height))
        let size = CGSize(width: max(1, image.size.width * scale), height: max(1, image.size.height * scale))
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        format.opaque = true
        let data = UIGraphicsImageRenderer(size: size, format: format).jpegData(withCompressionQuality: 0.85) { _ in
            image.draw(in: CGRect(origin: .zero, size: size))
        }
        meal.analyze(id: id, text: nil, image: data, catalog: request.catalog)
    }
}

@MainActor
private final class MessageRelay: NSObject, WKScriptMessageHandler {
    private weak var delegate: WKScriptMessageHandler?
    init(_ delegate: WKScriptMessageHandler) { self.delegate = delegate }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(controller, didReceive: message)
    }
}


@MainActor
private final class VideoPreviewNavigationController: UINavigationController {
    override var preferredStatusBarStyle: UIStatusBarStyle {
        traitCollection.userInterfaceStyle == .dark ? .lightContent : .darkContent
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        let appearance = UINavigationBarAppearance()
        appearance.configureWithOpaqueBackground()
        let background = UIColor { traits in appBackground(dark: traits.userInterfaceStyle == .dark) }
        appearance.backgroundColor = background
        appearance.titleTextAttributes = [.foregroundColor: UIColor.label]
        navigationBar.standardAppearance = appearance
        navigationBar.scrollEdgeAppearance = appearance
        navigationBar.compactAppearance = appearance
        navigationBar.tintColor = .label
        view.backgroundColor = background
    }
}

@MainActor
private final class VideoPreviewController: UIViewController {
    private let videoID: String
    private let start: Int
    private let arabic: Bool

    init(videoID: String, start: Int, arabic: Bool) {
        self.videoID = videoID
        self.start = start
        self.arabic = arabic
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { nil }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let player = WKWebView(frame: .zero, configuration: config)
        player.isOpaque = false
        player.backgroundColor = .black
        view = player
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = arabic ? "معاينة الفيديو" : "Video preview"
        navigationItem.leftBarButtonItem = UIBarButtonItem(
            title: arabic ? "إغلاق" : "Close", style: .done, target: self, action: #selector(closePreview)
        )
        navigationItem.rightBarButtonItem = UIBarButtonItem(
            title: "YouTube", style: .plain, target: self, action: #selector(openYouTube)
        )

        guard let player = view as? WKWebView,
              let embed = URL(string: "https://www.youtube.com/embed/\(videoID)?autoplay=1&playsinline=1&rel=0&start=\(start)"),
              let appID = Bundle.main.bundleIdentifier else { return }
        var request = URLRequest(url: embed)
        // YouTube uses the app's bundle identifier as the referrer for native WebView embeds.
        request.setValue("https://\(appID.lowercased())/", forHTTPHeaderField: "Referer")
        player.load(request)
    }

    @objc private func closePreview() {
        if let player = view as? WKWebView {
            player.loadHTMLString("", baseURL: nil)
        }
        dismiss(animated: true)
    }

    @objc private func openYouTube() {
        guard let url = URL(string: "https://www.youtube.com/watch?v=\(videoID)&t=\(start)s") else { return }
        if let player = view as? WKWebView {
            player.evaluateJavaScript("document.querySelector('video')?.pause()")
        }
        present(SFSafariViewController(url: url), animated: true)
    }
}
