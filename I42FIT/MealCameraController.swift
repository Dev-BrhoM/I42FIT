import AVFoundation
import UIKit

@MainActor
final class MealCameraController: UIViewController {
    enum Result {
        case photo(UIImage)
        case cancelled
        case unavailable
    }

    private let camera = MealCameraSession()
    private lazy var preview = AVCaptureVideoPreviewLayer(session: camera.session)
    private let shutter = UIButton(type: .system)
    private let close = UIButton(type: .system)
    private let status = UILabel()
    private let arabic: Bool
    private var completion: ((Result) -> Void)?
    private var takingPhoto = false
    private var captureTimeout: Task<Void, Never>?

    init(arabic: Bool, completion: @escaping (Result) -> Void) {
        self.arabic = arabic
        self.completion = completion
        super.init(nibName: nil, bundle: nil)
        modalPresentationStyle = .fullScreen
    }

    required init?(coder: NSCoder) { nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        preview.videoGravity = .resizeAspectFill
        view.layer.addSublayer(preview)

        close.translatesAutoresizingMaskIntoConstraints = false
        close.setTitle(arabic ? "إلغاء" : "Cancel", for: .normal)
        close.tintColor = .white
        close.backgroundColor = UIColor.black.withAlphaComponent(0.65)
        close.layer.cornerRadius = 12
        close.addTarget(self, action: #selector(cancel), for: .touchUpInside)

        shutter.translatesAutoresizingMaskIntoConstraints = false
        shutter.accessibilityLabel = arabic ? "التقاط صورة الوجبة" : "Take meal photo"
        shutter.backgroundColor = .white
        shutter.layer.cornerRadius = 34
        shutter.layer.borderWidth = 4
        shutter.layer.borderColor = UIColor.lightGray.cgColor
        shutter.isEnabled = false
        shutter.alpha = 0.5
        shutter.addTarget(self, action: #selector(takePhoto), for: .touchUpInside)

        status.translatesAutoresizingMaskIntoConstraints = false
        status.text = arabic ? "جارٍ تشغيل الكاميرا…" : "Starting camera…"
        status.textColor = .white
        status.textAlignment = .center
        status.numberOfLines = 2
        status.font = .preferredFont(forTextStyle: .subheadline)
        for control in [close, shutter, status] { view.addSubview(control) }
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            close.topAnchor.constraint(equalTo: safe.topAnchor, constant: 12),
            close.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 16),
            close.widthAnchor.constraint(greaterThanOrEqualToConstant: 72),
            close.heightAnchor.constraint(equalToConstant: 44),
            shutter.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            shutter.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -24),
            shutter.widthAnchor.constraint(equalToConstant: 68),
            shutter.heightAnchor.constraint(equalTo: shutter.widthAnchor),
            status.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 16),
            status.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -16),
            status.bottomAnchor.constraint(equalTo: shutter.topAnchor, constant: -12)
        ])
        let notifications = NotificationCenter.default
        notifications.addObserver(self, selector: #selector(interrupted), name: AVCaptureSession.wasInterruptedNotification, object: camera.session)
        notifications.addObserver(self, selector: #selector(interruptionEnded), name: AVCaptureSession.interruptionEndedNotification, object: camera.session)
        notifications.addObserver(self, selector: #selector(runtimeError), name: AVCaptureSession.runtimeErrorNotification, object: camera.session)
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        camera.start { [weak self] running in
            guard let self, self.completion != nil else { return }
            if running {
                self.setPortraitPreview()
                self.showReady()
            } else {
                self.finish(.unavailable)
            }
        }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        preview.frame = view.bounds
        setPortraitPreview()
    }

    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        camera.stop()
    }

    private func setPortraitPreview() {
        guard let connection = preview.connection else { return }
        if #available(iOS 17, *) {
            if connection.isVideoRotationAngleSupported(90) { connection.videoRotationAngle = 90 }
        } else if connection.isVideoOrientationSupported {
            connection.videoOrientation = .portrait
        }
    }

    private func showReady() {
        guard !takingPhoto else { return }
        shutter.isEnabled = true
        shutter.alpha = 1
        status.text = nil
    }

    @objc nonisolated private func interrupted() {
        Task { @MainActor [weak self] in
            guard let self else { return }
            self.shutter.isEnabled = false
            self.shutter.alpha = 0.5
            self.status.text = self.arabic ? "الكاميرا متوقفة مؤقتًا." : "Camera paused temporarily."
        }
    }

    @objc nonisolated private func interruptionEnded() {
        Task { @MainActor [weak self] in
            guard let self, self.completion != nil, self.viewIfLoaded?.window != nil else { return }
            self.showReady()
        }
    }

    @objc nonisolated private func runtimeError() {
        Task { @MainActor [weak self] in self?.finish(.unavailable) }
    }

    @objc private func cancel() { finish(.cancelled) }

    @objc private func takePhoto() {
        guard !takingPhoto else { return }
        takingPhoto = true
        shutter.isEnabled = false
        shutter.alpha = 0.5
        status.text = arabic ? "جارٍ التقاط الصورة…" : "Taking photo…"
        camera.capture { [weak self] data in
            guard let self else { return }
            if let data, let image = UIImage(data: data) { self.finish(.photo(image)) }
            else { self.finish(.unavailable) }
        }
        captureTimeout = Task { [weak self] in
            try? await Task.sleep(for: .seconds(8))
            if !Task.isCancelled { self?.finish(.unavailable) }
        }
    }

    private func finish(_ result: Result) {
        guard let completion else { return }
        self.completion = nil
        captureTimeout?.cancel()
        camera.stop()
        dismiss(animated: true) { completion(result) }
    }
}

private final class MealCameraSession: NSObject, AVCapturePhotoCaptureDelegate, @unchecked Sendable {
    let session = AVCaptureSession()
    private let output = AVCapturePhotoOutput()
    private let queue = DispatchQueue(label: "com.i42fit.meal-camera")
    private var configured = false
    private var photoCompletion: (@MainActor (Data?) -> Void)?

    func start(completion: @escaping @MainActor (Bool) -> Void) {
        queue.async {
            if !self.configured { self.configured = self.configure() }
            if self.configured && !self.session.isRunning { self.session.startRunning() }
            let running = self.session.isRunning
            Task { @MainActor in completion(running) }
        }
    }

    private func configure() -> Bool {
        guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let input = try? AVCaptureDeviceInput(device: device) else { return false }
        session.beginConfiguration()
        defer { session.commitConfiguration() }
        session.sessionPreset = .photo
        guard session.canAddInput(input), session.canAddOutput(output) else { return false }
        session.addInput(input)
        session.addOutput(output)
        if let connection = output.connection(with: .video) {
            if #available(iOS 17, *) {
                if connection.isVideoRotationAngleSupported(90) { connection.videoRotationAngle = 90 }
            } else if connection.isVideoOrientationSupported {
                connection.videoOrientation = .portrait
            }
        }
        return true
    }

    func capture(completion: @escaping @MainActor (Data?) -> Void) {
        queue.async {
            guard self.session.isRunning, self.photoCompletion == nil else {
                Task { @MainActor in completion(nil) }
                return
            }
            self.photoCompletion = completion
            let settings = AVCapturePhotoSettings()
            if self.output.supportedFlashModes.contains(.auto) { settings.flashMode = .auto }
            self.output.capturePhoto(with: settings, delegate: self)
        }
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: (any Error)?) {
        let data = error == nil ? photo.fileDataRepresentation() : nil
        queue.async {
            let completion = self.photoCompletion
            self.photoCompletion = nil
            Task { @MainActor in completion?(data) }
        }
    }

    func stop() {
        queue.async {
            self.photoCompletion = nil
            if self.session.isRunning { self.session.stopRunning() }
        }
    }
}
