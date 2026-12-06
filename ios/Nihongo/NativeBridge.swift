import AVFoundation
import UIKit
import UserNotifications
import WebKit
import os

enum Log {
    static let page = Logger(subsystem: "uk.clipt.nihongo", category: "page")
    static let app = Logger(subsystem: "uk.clipt.nihongo", category: "app")
}

// What the pages can ask of the phone. NativeBridge.script runs before the
// page's own scripts and defines window.nativeApp; japanese-quiz.html feature-
// detects it, so in Safari none of this exists and nothing changes.
//
//   nativeApp.haptic(kind)    light | medium | selection | success | error
//   nativeApp.schedule(plan)  {on, items:[{id, at, title, body, badge}], badge}
//                             (built by PlayCore.reminderPlan, tested in JS)
//   nativeApp.openSettings()  this app's page in iOS Settings
//   speechSynthesis.*         replaced by AVSpeechSynthesizer, see below
//   SpeechRecognition         one-line recogniser for the role-plays (Listener)
//
// The phone answers with window.onNativeStatus({notifications}) and
// window.__nativeTTS.start/end(id).
final class NativeBridge: NSObject, WKScriptMessageHandler, AVSpeechSynthesizerDelegate {
    weak var webView: WKWebView?

    static let script = """
    (() => {
      const post = m => { try { window.webkit.messageHandlers.app.postMessage(m); } catch (e) {} };
      window.nativeApp = {
        platform: 'ios',
        haptic: kind => post({ op: 'haptic', kind: String(kind) }),
        schedule: plan => post({ op: 'schedule', plan: JSON.stringify(plan) }),
        openSettings: () => post({ op: 'openSettings' }),
      };

      // Web Speech synthesis, spoken by iOS itself: the best Japanese voice
      // installed, audible with the ring switch on silent, music ducked only
      // while a word is spoken. Same API, so the pages' speak code is unchanged.
      let seq = 0;
      const live = new Map();
      const fire = (u, type) => { try { if (u && u['on' + type]) u['on' + type]({ type, utterance: u }); } catch (e) {} };
      function Utterance(text) {
        this.text = text == null ? '' : String(text);
        this.lang = 'ja-JP'; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null;
        this.onstart = this.onend = this.onerror = this.onboundary = null;
      }
      Utterance.prototype.addEventListener = function (type, fn) { this['on' + type] = fn; };
      const voice = { name: 'iOS Japanese', lang: 'ja-JP', localService: true, default: true, voiceURI: 'native-ja' };
      const synth = {
        get speaking() { return live.size > 0; },
        pending: false, paused: false, onvoiceschanged: null,
        getVoices: () => [voice],
        speak(u) {
          const id = ++seq;
          live.set(id, u);
          post({ op: 'speak', id, text: String(u.text || ''), lang: String(u.lang || 'ja-JP'),
                 rate: Number(u.rate) || 1, pitch: Number(u.pitch) || 1 });
        },
        cancel() {
          post({ op: 'stopSpeaking' });
          const was = [...live.values()];
          live.clear();
          was.forEach(u => fire(u, 'end'));
        },
        pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
      };
      window.__nativeTTS = {
        start: id => fire(live.get(id), 'start'),
        end: id => { const u = live.get(id); live.delete(id); fire(u, 'end'); },
      };
      try {
        Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true });
        window.SpeechSynthesisUtterance = Utterance;
      } catch (e) {}

      // Web Speech recognition, heard by Apple's recogniser (Listener.swift).
      // One utterance per start(), like continuous=false in a browser.
      let rseq = 0;
      const ears = new Map();
      function Recognition() {
        this.lang = 'ja-JP'; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1;
        this.onresult = this.onerror = this.onend = this.onstart = null;
      }
      Recognition.prototype.start = function () { const id = ++rseq; this._id = id; ears.set(id, this);
        post({ op: 'listen', id, lang: String(this.lang || 'ja-JP') }); };
      Recognition.prototype.stop = Recognition.prototype.abort = function () { post({ op: 'stopListening' }); };
      Recognition.prototype.addEventListener = function (type, fn) { this['on' + type] = fn; };
      const call = (r, type, ev) => { try { if (r && r['on' + type]) r['on' + type](ev); } catch (e) {} };
      window.__nativeSTT = {
        start: id => call(ears.get(id), 'start', { type: 'start' }),
        result: (id, text) => call(ears.get(id), 'result', { type: 'result', resultIndex: 0,
          results: [Object.assign([{ transcript: text, confidence: 1 }], { isFinal: true })] }),
        error: (id, code) => call(ears.get(id), 'error', { type: 'error', error: code }),
        end: id => { const r = ears.get(id); ears.delete(id); call(r, 'end', { type: 'end' }); },
      };
      window.SpeechRecognition = window.webkitSpeechRecognition = Recognition;
    })();
    """

    private let synth = AVSpeechSynthesizer()
    private lazy var listener = Listener { [weak self] source in self?.js(source) }
    private var spoken: [ObjectIdentifier: Int] = [:]
    private lazy var japaneseVoice: AVSpeechSynthesisVoice? = Self.bestVoice(for: "ja-JP")
    private var deactivate: DispatchWorkItem?

    private let tapLight = UIImpactFeedbackGenerator(style: .light)
    private let tapMedium = UIImpactFeedbackGenerator(style: .medium)
    private let pick = UISelectionFeedbackGenerator()
    private let outcome = UINotificationFeedbackGenerator()

    override init() {
        super.init()
        synth.delegate = self
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let op = body["op"] as? String else { return }
        switch op {
        case "haptic":
            haptic(body["kind"] as? String ?? "")
        case "schedule":
            if let json = body["plan"] as? String { apply(planJSON: json) }
        case "openSettings":
            if let url = URL(string: UIApplication.openNotificationSettingsURLString) { UIApplication.shared.open(url) }
        case "speak":
            speak(id: body["id"] as? Int ?? 0, text: body["text"] as? String ?? "",
                  lang: body["lang"] as? String ?? "ja-JP",
                  rate: body["rate"] as? Double ?? 1, pitch: body["pitch"] as? Double ?? 1)
        case "stopSpeaking":
            synth.stopSpeaking(at: .immediate)
        case "listen":
            synth.stopSpeaking(at: .immediate)
            deactivate?.cancel()
            listener.start(id: body["id"] as? Int ?? 0, lang: body["lang"] as? String ?? "ja-JP")
        case "stopListening":
            listener.stop()
        default:
            break
        }
    }

    // MARK: Haptics

    private func haptic(_ kind: String) {
        switch kind {
        case "light": tapLight.impactOccurred()
        case "medium": tapMedium.impactOccurred()
        case "selection": pick.selectionChanged()
        case "success": outcome.notificationOccurred(.success)
        case "error": outcome.notificationOccurred(.error)
        case "warning": outcome.notificationOccurred(.warning)
        default: break
        }
    }

    // MARK: Reminders

    private func apply(planJSON json: String) {
        Reminders.shared.apply(json: json) { [weak self] status in self?.sendStatus(status) }
    }

    // As the app goes to the background the page works out the plan once more
    // (it knows the session you just finished), so tonight's nudge is dropped
    // and the badge shows what's due now.
    func pullPlan() {
        guard let webView else { return }
        let task = UIApplication.shared.beginBackgroundTask(withName: "reminders")
        webView.evaluateJavaScript("window.nativePlan ? JSON.stringify(window.nativePlan()) : null") { [weak self] result, _ in
            if let json = result as? String { self?.apply(planJSON: json) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) { UIApplication.shared.endBackgroundTask(task) }
        }
    }

    func refreshStatus() {
        Reminders.shared.status { [weak self] status in self?.sendStatus(status) }
    }

    private func sendStatus(_ status: String) {
        DispatchQueue.main.async {
            self.webView?.evaluateJavaScript("window.onNativeStatus && window.onNativeStatus({notifications: '\(status)'})")
        }
    }

    // MARK: Speech

    private func speak(id: Int, text: String, lang: String, rate: Double, pitch: Double) {
        guard !text.isEmpty else { return }
        let u = AVSpeechUtterance(string: text)
        u.voice = lang.hasPrefix("ja") ? japaneseVoice : AVSpeechSynthesisVoice(language: lang)
        // Web rate 1 is the platform's normal pace; the pages use 0.85 (and slower for 🐢).
        let r = Double(AVSpeechUtteranceDefaultSpeechRate) * rate
        u.rate = Float(min(max(r, Double(AVSpeechUtteranceMinimumSpeechRate)), Double(AVSpeechUtteranceMaximumSpeechRate)))
        u.pitchMultiplier = Float(min(max(pitch, 0.5), 2))
        deactivate?.cancel()
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .spokenAudio, options: [.duckOthers, .interruptSpokenAudioAndMixWithOthers])
        try? session.setActive(true)
        spoken[ObjectIdentifier(u)] = id
        synth.speak(u)
    }

    func speechSynthesizer(_ s: AVSpeechSynthesizer, didStart u: AVSpeechUtterance) {
        if let id = spoken[ObjectIdentifier(u)] { js("window.__nativeTTS && window.__nativeTTS.start(\(id))") }
    }

    func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) { finished(u) }
    func speechSynthesizer(_ s: AVSpeechSynthesizer, didCancel u: AVSpeechUtterance) { finished(u) }

    private func finished(_ u: AVSpeechUtterance) {
        if let id = spoken.removeValue(forKey: ObjectIdentifier(u)) {
            js("window.__nativeTTS && window.__nativeTTS.end(\(id))")
        }
        // Hand the volume back to the music a moment after the last word.
        deactivate?.cancel()
        let work = DispatchWorkItem { [weak self] in
            guard let self, !self.synth.isSpeaking else { return }
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
        deactivate = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6, execute: work)
    }

    private func js(_ source: String) {
        DispatchQueue.main.async { self.webView?.evaluateJavaScript(source) }
    }

    // Premium > enhanced > default; among equals the classic Kyoko/Otoya over
    // the Eloquence novelty voices.
    static func bestVoice(for lang: String) -> AVSpeechSynthesisVoice? {
        let preferred = ["Kyoko", "Otoya", "O-ren", "Hattori"]
        let rank: (AVSpeechSynthesisVoice) -> (Int, Int) = { v in
            let name = preferred.firstIndex { v.name.contains($0) }.map { preferred.count - $0 } ?? 0
            return (v.quality.rawValue, name)
        }
        let voices = AVSpeechSynthesisVoice.speechVoices().filter { $0.language == lang }
        return voices.max { rank($0) < rank($1) } ?? AVSpeechSynthesisVoice(language: lang)
    }

    // MARK: Debug probe (launch argument -probe 1): what the web view supports.

    func probe() {
        let js = """
        const out = { native: !!window.nativeApp, sw: 'serviceWorker' in navigator };
        try {
          const r = await navigator.serviceWorker.getRegistration();
          out.swRegistered = !!r; out.swActive = !!(r && r.active);
          out.swControls = !!navigator.serviceWorker.controller;
        } catch (e) { out.swError = String(e); }
        try {
          out.caches = {};
          for (const k of await caches.keys()) out.caches[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname.split('/').pop() + new URL(r.url).search);
        } catch (e) { out.cacheError = String(e); }
        out.voices = speechSynthesis.getVoices().map(v => v.name);
        // Gist sync from an app-bound web view: a custom header forces the CORS preflight a token sync makes.
        out.github = await fetch('https://api.github.com/zen', { headers: { 'X-GitHub-Api-Version': '2022-11-28' } })
          .then(r => r.status, e => String(e));
        try { out.words = (JSON.parse(localStorage.getItem('jp-vocab-deck') || '{}').words || []).length; } catch (e) {}
        out.plan = window.nativePlan ? window.nativePlan() : null;
        out.insets = getComputedStyle(document.documentElement).getPropertyValue('--sat') || null;
        out.page = location.pathname + location.hash;
        return JSON.stringify(out);
        """
        webView?.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { result in
            switch result {
            case .success(let value): Log.app.notice("probe \(String(describing: value), privacy: .public)")
            case .failure(let error): Log.app.error("probe failed \(error.localizedDescription, privacy: .public)")
            }
        }
        Log.app.notice("voice \(self.japaneseVoice?.name ?? "none", privacy: .public) q=\(self.japaneseVoice?.quality.rawValue ?? 0)")
    }
}

// Local notifications only: nothing leaves the phone.
final class Reminders {
    static let shared = Reminders()
    private let center = UNUserNotificationCenter.current()
    private let prefix = "nihongo."

    private struct Item: Decodable { let id: String; let at: Double; let title: String; let body: String; let badge: Int }
    private struct Plan: Decodable { let on: Bool; let items: [Item]; let badge: Int }

    // Asks for permission the first time reminders are on (the default), then
    // replaces every pending reminder with the page's plan.
    func apply(json: String, status report: @escaping (String) -> Void) {
        guard let data = json.data(using: .utf8), let plan = try? JSONDecoder().decode(Plan.self, from: data) else {
            Log.app.error("bad reminder plan")
            return
        }
        center.getNotificationSettings { settings in
            switch settings.authorizationStatus {
            case .notDetermined:
                guard plan.on else { report("notDetermined"); return }
                // Re-read the setting afterwards rather than trusting `granted`:
                // two quick plans can both ask, and only one sees the answer.
                self.center.requestAuthorization(options: [.alert, .sound, .badge]) { _, _ in
                    self.status { now in
                        report(now)
                        if now == "granted" { self.schedule(plan) }
                    }
                }
            case .denied:
                report("denied")
            default:
                report("granted")
                self.schedule(plan)
            }
        }
    }

    func status(_ report: @escaping (String) -> Void) {
        center.getNotificationSettings { settings in
            switch settings.authorizationStatus {
            case .notDetermined: report("notDetermined")
            case .denied: report("denied")
            default: report("granted")
            }
        }
    }

    func clearDelivered() {
        center.removeAllDeliveredNotifications()
    }

    private func schedule(_ plan: Plan) {
        center.setBadgeCount(plan.on ? plan.badge : 0)
        center.getPendingNotificationRequests { pending in
            let ours = pending.map(\.identifier).filter { $0.hasPrefix(self.prefix) }
            self.center.removePendingNotificationRequests(withIdentifiers: ours)
            guard plan.on else { return }
            let now = Date()
            for item in plan.items.prefix(20) {
                let when = Date(timeIntervalSince1970: item.at / 1000)
                guard when > now else { continue }
                let content = UNMutableNotificationContent()
                content.title = item.title
                content.body = item.body
                content.sound = .default
                content.badge = NSNumber(value: item.badge)
                content.threadIdentifier = "daily"
                let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: when)
                let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
                self.center.add(UNNotificationRequest(identifier: self.prefix + item.id, content: content, trigger: trigger))
            }
            Log.app.notice("scheduled \(min(plan.items.count, 20)) reminders, badge \(plan.badge)")
        }
    }
}
