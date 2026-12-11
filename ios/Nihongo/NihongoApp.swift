import SwiftUI
import UserNotifications
import WebKit

// Keiko - the vocab app (Play + Flashcards) in one web view on the hosted pages.
// Everything you see is japanese-quiz.html / japanese-vocab.html from GitHub
// Pages, so a web push reaches the phone without a rebuild. Swift adds only
// what Safari can't: reminders + badge, haptics, a native Japanese voice that
// plays on silent, and (via WKAppBoundDomains) the service worker for offline.
@main
struct NihongoApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate

    var body: some Scene {
        WindowGroup {
            ShellView()
                .ignoresSafeArea()               // the pages pad themselves with env(safe-area-inset-*)
                .background(Color("Ground"))
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self   // before launch ends, so a cold-start tap is seen
        return true
    }

    // A reminder arriving while you're already in the app: nothing to show.
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([])
    }

    // Tapping a reminder opens the daily session.
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler done: @escaping () -> Void) {
        DispatchQueue.main.async { Shell.openDaily() }
        done()
    }
}

enum Shell {
    static let hostedBase = URL(string: "https://clipt25.github.io/japanese-vocab/")!
    static let playPage = "japanese-quiz.html"
    static let pages: Set<String> = ["japanese-quiz.html", "japanese-vocab.html", "index.html"]

    // `-startURL http://localhost:8766/` (a launch argument) points a dev build
    // at the Mac's `python3 serve.py` instead.
    static var base: URL {
        guard let s = UserDefaults.standard.string(forKey: "startURL"), let u = URL(string: s) else { return hostedBase }
        return u.hasDirectoryPath ? u : u.deletingLastPathComponent()
    }

    // Reopen on the page you last had open (Play unless you were in Flashcards).
    static var startURL: URL {
        let last = UserDefaults.standard.string(forKey: "lastPage").flatMap { pages.contains($0) ? $0 : nil }
        return base.appendingPathComponent(last ?? playPage)
    }

    static var dailyURL: URL {
        var parts = URLComponents(url: base.appendingPathComponent(playPage), resolvingAgainstBaseURL: false)!
        parts.fragment = "daily"
        return parts.url!
    }

    // Any page of the site counts as the app; everything else opens in Safari.
    static func isApp(_ url: URL?) -> Bool {
        guard let url else { return false }
        return url.host == base.host && url.port == base.port && url.path.hasPrefix(base.path)
    }

    // A reminder tap before the web view exists is remembered for its first load.
    static weak var controller: ShellController?
    static var pendingDaily = false
    static func openDaily() {
        if let controller { controller.openDaily() } else { pendingDaily = true }
    }
}

struct ShellView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> ShellController { ShellController() }
    func updateUIViewController(_ controller: ShellController, context: Context) {}
}

final class ShellController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var webView: WKWebView!
    private let bridge = NativeBridge()
    private var loadedAt = Date()
    private var ownLoad: URL?        // the navigation load() itself started
    private var themeObservation: NSKeyValueObservation?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Ground")

        let config = WKWebViewConfiguration()
        config.limitsNavigationsToAppBoundDomains = true   // required for the service worker (offline)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(bridge, name: "app")
        config.userContentController.add(ConsoleRelay(), name: "console")
        config.userContentController.addUserScript(WKUserScript(
            source: ConsoleRelay.script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.addUserScript(WKUserScript(
            source: NativeBridge.script, injectionTime: .atDocumentStart, forMainFrameOnly: true))

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.isInspectable = true                 // Safari > Develop, for debugging
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        webView.isOpaque = false
        webView.backgroundColor = UIColor(named: "Ground")
        webView.underPageBackgroundColor = UIColor(named: "Ground")
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        // Edge to edge: the pages use viewport-fit=cover and pad for the notch themselves.
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
        ])
        bridge.webView = webView

        // The page's theme-color (dark #0e0d0b / light #f5efe3) drives the
        // status bar and the colour behind the page.
        themeObservation = webView.observe(\.themeColor, options: [.new]) { [weak self] web, _ in
            DispatchQueue.main.async { self?.applyTheme(web.themeColor) }
        }

        Shell.controller = self
        if Shell.pendingDaily {
            Shell.pendingDaily = false
            load(Shell.dailyURL)
        } else {
            load(Shell.startURL)
        }

        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(cameBack), name: UIApplication.willEnterForegroundNotification, object: nil)
        nc.addObserver(self, selector: #selector(goingAway), name: UIApplication.willResignActiveNotification, object: nil)
    }

    // Revalidate the page on every load: Pages says max-age=600 and a phone
    // must never run a ten-minute-old copy after a deploy. Offline, the
    // service worker answers from its cache instead.
    private func load(_ url: URL) {
        loadedAt = Date()
        ownLoad = url
        webView.load(URLRequest(url: url, cachePolicy: .reloadRevalidatingCacheData))
    }

    func openDaily() {
        if webView.url?.lastPathComponent == Shell.playPage, Shell.isApp(webView.url) {
            webView.evaluateJavaScript("window.nativeOpenDaily && window.nativeOpenDaily()")
        } else {
            load(Shell.dailyURL)
        }
    }

    private func applyTheme(_ color: UIColor?) {
        guard let color else { return }
        var white: CGFloat = 0
        color.getWhite(&white, alpha: nil)
        let dark = white < 0.5
        view.window?.overrideUserInterfaceStyle = dark ? .dark : .light   // status bar follows
        view.backgroundColor = color
        webView.backgroundColor = color
        webView.underPageBackgroundColor = color
    }

    // Back after a long time away: pick up any deploy, but never mid-game.
    @objc private func cameBack() {
        Reminders.shared.clearDelivered()
        bridge.refreshStatus()
        guard Date().timeIntervalSince(loadedAt) > 30 * 60 else { return }
        webView.evaluateJavaScript("typeof state === 'object' && state.screen") { [weak self] screen, _ in
            guard let self else { return }
            if let s = screen as? String, ["quiz", "session", "speed"].contains(s) { return }
            self.load(self.webView.url.flatMap { Shell.isApp($0) ? $0 : nil } ?? Shell.startURL)
        }
    }

    // Leaving the app: schedule tomorrow's reminders from the freshest progress
    // and set the badge to the reviews due now.
    @objc private func goingAway() {
        bridge.pullPlan()
    }

    // MARK: WKNavigationDelegate

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        // Moving between Play and Flashcards: fetch the page fresh too.
        // (WebKit does not report a navigation's cache policy back faithfully,
        // so "is this the load I started" is tracked, not inferred.)
        if action.targetFrame?.isMainFrame == true, Shell.isApp(url), let url {
            if url == ownLoad || action.navigationType != .linkActivated && action.navigationType != .other {
                ownLoad = nil
                decisionHandler(.allow)
            } else {
                decisionHandler(.cancel)
                load(url)
            }
            return
        }
        // Anything off-site (GitHub token page, a dictionary link) belongs in Safari.
        if action.targetFrame?.isMainFrame != false, let url, !Shell.isApp(url), url.scheme != "about",
           url.scheme != "data", url.scheme != "blob" {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if Shell.isApp(webView.url), let page = webView.url?.lastPathComponent, Shell.pages.contains(page) {
            UserDefaults.standard.set(page, forKey: "lastPage")
        }
        bridge.refreshStatus()
        if UserDefaults.standard.bool(forKey: "probe") { bridge.probe() }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        showOffline(error)
    }

    // iOS reclaims a background web view's process under memory pressure.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        load(webView.url.flatMap { Shell.isApp($0) ? $0 : nil } ?? Shell.startURL)
    }

    private func showOffline(_ error: Error) {
        let html = """
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
        <body style="font:17px -apple-system;padding:72px 24px;background:#0e0d0b;color:#c8b99a">
        <h2 style="font-weight:400">Keiko can't load right now</h2><p style="color:#8a7f6c">\(error.localizedDescription)</p>
        <p><a href="\(Shell.startURL.absoluteString)" style="color:#f2b8c6;font-size:19px">Try again</a></p></body>
        """
        webView.loadHTMLString(html, baseURL: Shell.base)
    }

    // MARK: WKUIDelegate - without these, alert/confirm/prompt silently do
    // nothing in a web view (delete-word confirm, setup link, import result).

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?, initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (String?) -> Void) {
        let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        alert.addTextField { field in
            field.text = defaultText
            field.autocorrectionType = .no
            field.autocapitalizationType = .none
        }
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(alert.textFields?.first?.text) })
        present(alert, animated: true)
    }
}

// The page's console in the device log, so a failure on the phone is visible
// from the Mac (`log stream --predicate 'subsystem == "uk.clipt.nihongo"'`).
final class ConsoleRelay: NSObject, WKScriptMessageHandler {
    static let script = """
    (() => {
      const send = (level, args) => { try { window.webkit.messageHandlers.console.postMessage(
        level + ' ' + args.map(a => a instanceof Error ? a.stack || a.message : typeof a === 'string' ? a : JSON.stringify(a)).join(' ')); } catch {} };
      for (const level of ['warn', 'error']) {
        const original = console[level];
        console[level] = (...args) => { send(level, args); original.apply(console, args); };
      }
      addEventListener('error', e => send('error', [e.message + ' @ ' + e.filename + ':' + e.lineno]));
      addEventListener('unhandledrejection', e => send('error', ['unhandled: ' + (e.reason?.stack || e.reason)]));
    })();
    """

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        if let line = message.body as? String { Log.page.notice("\(line, privacy: .public)") }
    }
}
