import Foundation
import Vision

let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
try VNImageRequestHandler(url: URL(fileURLWithPath: CommandLine.arguments[1])).perform([request])
let screen = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string.lowercased() }.joined(separator: " ")
let labels = ["not now", "save password", "passwords", "autofill", "never", "sign in", "sign up",
              "wrong username", "no account", "network", "firebase", "permission", "allow", "tracking",
              "continue", "welcome", "games", "tools", "memory grid", "ready", "loading", "signing in",
              "settings", "later", "icloud", "paste", "apple account", "cancel", "done", "close"]
print("Recognized interface labels:", labels.filter { screen.contains($0) })
