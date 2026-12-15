import UIKit
import WebKit
import AVFoundation
import Speech

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let host = UIWindow(frame: UIScreen.main.bounds)
        host.rootViewController = Reader()
        host.makeKeyAndVisible()
        window = host
        return true
    }
    func applicationDidEnterBackground(_ application: UIApplication) {
        (window?.rootViewController as? Reader)?.pause()
    }
}

final class Reader: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!
    private let engine = AVAudioEngine()
    private let speech = SFSpeechRecognizer(locale: Locale(identifier: "hi-IN"))
    private var task: SFSpeechRecognitionTask?
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var listening = false
    private var session = 0
    private var partial = ""
    private var tapInstalled = false

    override func viewDidLoad() {
        super.viewDidLoad()
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        config.userContentController.add(self, name: "bhakti")
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.translatesAutoresizingMaskIntoConstraints = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = true
        view.backgroundColor = UIColor(red: 1, green: 0.98, blue: 0.94, alpha: 1)
        view.addSubview(web)
        let guide = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo:guide.topAnchor),
            web.bottomAnchor.constraint(equalTo:guide.bottomAnchor),
            web.leadingAnchor.constraint(equalTo:guide.leadingAnchor),
            web.trailingAnchor.constraint(equalTo:guide.trailingAnchor)
        ])
        let root = Bundle.main.bundleURL.appendingPathComponent("dist", isDirectory: true)
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo:root)
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
    }
    func pause() {
        if listening { finish("") }
        web?.evaluateJavaScript("window.bhaktiPause?.()")
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.body as? String == "listen" else {return}
        if listening {finish(partial);return}
        session += 1
        let id = session
        listening = true
        partial = ""
        SFSpeechRecognizer.requestAuthorization { status in
            DispatchQueue.main.async {
                guard self.listening, id == self.session else {return}
                guard status == .authorized else {self.finish("");return}
                AVAudioSession.sharedInstance().requestRecordPermission { allowed in
                    DispatchQueue.main.async {
                        guard self.listening, id == self.session else {return}
                        if allowed { self.begin(id) } else {self.finish("")}
                    }
                }
            }
        }
    }
    private func begin(_ id: Int) {
        guard let speech = speech, speech.isAvailable else {finish("");return}
        do {
            let audio = AVAudioSession.sharedInstance()
            try audio.setCategory(.record, mode:.measurement)
            try audio.setActive(true)
            let req = SFSpeechAudioBufferRecognitionRequest()
            request = req
            req.shouldReportPartialResults = true
            let input = engine.inputNode
            let format = input.outputFormat(forBus: 0)
            guard format.sampleRate > 0, format.channelCount > 0 else {finish("");return}
            input.installTap(onBus:0, bufferSize:1024, format:format) { buffer,_ in req.append(buffer) }
            tapInstalled = true
            engine.prepare()
            try engine.start()
            task = speech.recognitionTask(with:req) { result, error in
                DispatchQueue.main.async {
                    guard id == self.session, self.listening else {return}
                    if let result = result {self.partial = result.bestTranscription.formattedString}
                    if result?.isFinal == true || error != nil {self.finish(self.partial)}
                }
            }
            DispatchQueue.main.asyncAfter(deadline:.now()+5) {
                if id == self.session && self.listening {self.finish(self.partial)}
            }
        } catch {finish("")}
    }
    private func finish(_ text:String) {
        listening = false
        engine.stop()
        if tapInstalled {engine.inputNode.removeTap(onBus:0);tapInstalled=false}
        request?.endAudio()
        task?.cancel()
        request = nil
        task = nil
        let audio = AVAudioSession.sharedInstance()
        try? audio.setActive(false, options:.notifyOthersOnDeactivation)
        try? audio.setCategory(.playback, mode:.spokenAudio)
        web.callAsyncJavaScript("window.bhaktiResult(value)", arguments:["value":text], in:nil, in:.page, completionHandler:nil)
    }
}
