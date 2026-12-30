package expo.modules.localnetwork

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoLocalNetworkModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExpoLocalNetwork")

    Events("onChange")

    AsyncFunction("setValueAsync") { value: String ->
      sendEvent("onChange", mapOf(
        "value" to value
      ))
    }
  }
}
