import AVFoundation
import Speech
import os

// One short Japanese utterance, heard by Apple's recogniser, for the Play
// role-plays ("say your line"). The page drives it through the Web Speech
// API shim in NativeBridge.script, so japanese-quiz.html uses the same code
// in Safari and in the app.
//
// One sentence per start(): it ends after a pause in the words, or after
// `maxSeconds`, and reports the text (or "no-speech") to the page.
final class Listener {
    private let js: (String) -> Void
    private let engine = AVAudioEngine()
    private var recognizer: SFSpeechRecognizer?
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var id = 0
    private var heard = ""
    private var running = false
    private var pause: DispatchWorkItem?
    private var cap: DispatchWorkItem?

    // Words unchanged this long and the line is over (the call assistant
    // measured 1.0 s on his phone for slow polite speech; a learner is slower).
    private let pauseSeconds = 1.4
    private let maxSeconds = 10.0

    init(js: @escaping (String) -> Void) { self.js = js }

    func start(id: Int, lang: String) {
        stop()
        self.id = id
        SFSpeechRecognizer.requestAuthorization { status in
            DispatchQueue.main.async {
                guard self.id == id else { return }
                guard status == .authorized else { return self.fail(id, "not-allowed") }
                AVAudioApplication.requestRecordPermission { granted in
                    DispatchQueue.main.async {
                        guard self.id == id else { return }
                        guard granted else { return self.fail(id, "not-allowed") }
                        self.begin(id: id, lang: lang)
                    }
                }
            }
        }
    }

    // The page aborted (left the screen): stop without reporting words.
    func stop() {
        guard running else { return }
        let was = id
        teardown()
        send("end", was)
    }

    private func begin(id: Int, lang: String) {
        let recognizer = SFSpeechRecognizer(locale: Locale(identifier: lang))
        guard let recognizer, recognizer.isAvailable else { return fail(id, "service-not-allowed") }
        self.recognizer = recognizer

        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playAndRecord, mode: .measurement, options: [.duckOthers, .defaultToSpeaker, .allowBluetooth])
            try session.setActive(true)
        } catch {
            Log.app.error("listen: audio session \(error.localizedDescription, privacy: .public)")
            return fail(id, "audio-capture")
        }

        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        request.addsPunctuation = false
        if recognizer.supportsOnDeviceRecognition { request.requiresOnDeviceRecognition = true }
        self.request = request

        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0 else { return fail(id, "audio-capture") }
        input.removeTap(onBus: 0)
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { [weak request] buffer, _ in
            request?.append(buffer)
        }
        engine.prepare()
        do { try engine.start() } catch {
            input.removeTap(onBus: 0)
            Log.app.error("listen: engine \(error.localizedDescription, privacy: .public)")
            return fail(id, "audio-capture")
        }

        heard = ""
        running = true
        send("start", id)
        task = recognizer.recognitionTask(with: request) { [weak self] result, error in
            DispatchQueue.main.async {
                guard let self, self.running, self.id == id else { return }
                if let result {
                    self.heard = result.bestTranscription.formattedString
                    if result.isFinal { return self.finish() }
                    self.waitForPause()
                } else if error != nil {
                    self.finish()
                }
            }
        }
        let capWork = DispatchWorkItem { [weak self] in self?.finish() }
        cap = capWork
        DispatchQueue.main.asyncAfter(deadline: .now() + maxSeconds, execute: capWork)
    }

    private func waitForPause() {
        pause?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.finish() }
        pause = work
        DispatchQueue.main.asyncAfter(deadline: .now() + pauseSeconds, execute: work)
    }

    private func finish() {
        guard running else { return }
        let text = heard.trimmingCharacters(in: .whitespacesAndNewlines)
        let was = id
        teardown()
        if text.isEmpty { send("error", was, "no-speech") }
        else { send("result", was, text) }
        send("end", was)
    }

    private func fail(_ id: Int, _ code: String) {
        teardown()
        send("error", id, code)
        send("end", id)
    }

    private func teardown() {
        running = false
        pause?.cancel(); pause = nil
        cap?.cancel(); cap = nil
        if engine.isRunning { engine.stop() }
        engine.inputNode.removeTap(onBus: 0)
        request?.endAudio(); request = nil
        task?.cancel(); task = nil
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    private func send(_ kind: String, _ id: Int, _ value: String = "") {
        let arg = (try? JSONSerialization.data(withJSONObject: [value]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        js("window.__nativeSTT && window.__nativeSTT.\(kind)(\(id), \(arg)[0])")
    }
}
