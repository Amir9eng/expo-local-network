import ExpoModulesCore

public class ExpoLocalNetworkModule: Module {
  /// iOS has no way to read the permission before the prompt was shown, so remember asking.
  private static let askedKey = "expo.modules.localnetwork.asked"

  public func definition() -> ModuleDefinition {
    Name("ExpoLocalNetwork")

    Function("isPermissionRequired") {
      true
    }

    AsyncFunction("getPermissionsAsync") { (promise: Promise) in
      guard UserDefaults.standard.bool(forKey: Self.askedKey) else {
        promise.resolve(Self.response("undetermined"))
        return
      }
      Self.probe(waitForAnswer: false, promise: promise)
    }

    AsyncFunction("requestPermissionsAsync") { (promise: Promise) in
      let asked = UserDefaults.standard.bool(forKey: Self.askedKey)
      UserDefaults.standard.set(true, forKey: Self.askedKey)
      // Once answered, iOS never shows the prompt again, so there's nothing to wait for.
      Self.probe(waitForAnswer: !asked, promise: promise)
    }
  }

  private static func probe(waitForAnswer: Bool, promise: Promise) {
    LocalNetworkProbe.run(waitForAnswer: waitForAnswer) { outcome in
      switch outcome {
      case .granted:
        promise.resolve(response("granted"))
      case .denied:
        promise.resolve(response("denied"))
      case .failed(let message):
        promise.reject("ERR_LOCAL_NETWORK_CHECK", message)
      }
    }
  }

  private static func response(_ status: String) -> [String: Any] {
    [
      "status": status,
      "granted": status == "granted",
      // iOS asks once; after that only the Settings app can change the answer.
      "canAskAgain": status == "undetermined",
      "expires": "never",
    ]
  }
}
