# Changelog

## 0.1.0

First release.

- `getPermissionsAsync()`, `requestPermissionsAsync()` and `useLocalNetworkPermission()` for local network access, with Expo's usual permission response.
- iOS: reads Local Network privacy (and shows the prompt) with a Bonjour check, since iOS has no API for it.
- Android 17: requests `ACCESS_LOCAL_NETWORK` when the app targets API 37; resolves `granted` otherwise, as Android does.
- `isPermissionRequired()`, and a config plugin for `NSLocalNetworkUsageDescription` and `NSBonjourServices`.
