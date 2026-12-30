import ExpoModulesCore

public class ExpoLocalNetworkModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoLocalNetwork")

    Events("onChange")

    AsyncFunction("setValueAsync") { (value: String) in
      self.sendEvent("onChange", [
        "value": value
      ])
    }
  }
}
