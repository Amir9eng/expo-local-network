package expo.modules.localnetwork

import android.os.Build
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val ACCESS_LOCAL_NETWORK = "android.permission.ACCESS_LOCAL_NETWORK"
private const val ANDROID_17 = 37

class ExpoLocalNetworkModule : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  /**
   * Android 17 only enforces the permission for apps that target API 37. Apps that target 36
   * or lower keep local network access through INTERNET, and shouldn't ask for it.
   */
  private val isPermissionRequired: Boolean
    get() = Build.VERSION.SDK_INT >= ANDROID_17 &&
      context.applicationInfo.targetSdkVersion >= ANDROID_17

  override fun definition() = ModuleDefinition {
    Name("ExpoLocalNetwork")

    Function("isPermissionRequired") {
      isPermissionRequired
    }

    AsyncFunction("getPermissionsAsync") { promise: Promise ->
      if (isPermissionRequired) {
        Permissions.getPermissionsWithPermissionsManager(appContext.permissions, promise, ACCESS_LOCAL_NETWORK)
      } else {
        promise.resolve(grantedResponse())
      }
    }

    AsyncFunction("requestPermissionsAsync") { promise: Promise ->
      if (isPermissionRequired) {
        Permissions.askForPermissionsWithPermissionsManager(appContext.permissions, promise, ACCESS_LOCAL_NETWORK)
      } else {
        promise.resolve(grantedResponse())
      }
    }
  }

  private fun grantedResponse() = mapOf(
    "status" to "granted",
    "granted" to true,
    "canAskAgain" to true,
    "expires" to "never"
  )
}
