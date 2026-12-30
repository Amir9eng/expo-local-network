# expo-local-network

Check and request **local network access** in Expo and React Native, with one API for both platforms:

- **iOS 14+ Local Network privacy.** iOS has no API that tells an app whether it has access, so this module reads it (and shows the prompt) by advertising and browsing for its own Bonjour service. A config plugin adds `NSLocalNetworkUsageDescription` and `NSBonjourServices`.
- **Android 17's `ACCESS_LOCAL_NETWORK` permission**, which apps that target API 37 must request before they can reach devices on the Wi-Fi network: printers, cameras, speakers, smart-home hubs, a dev server on your laptop.

Returns Expo's usual permission response, and comes with a `useLocalNetworkPermission()` hook.

<p align="center">
  <img src="https://raw.githubusercontent.com/Amir9eng/expo-local-network/main/docs/android-17.png" alt="Example app on Android 17 showing the permission granted after it was denied twice and then allowed in Settings" width="250">
  &nbsp;
  <img src="https://raw.githubusercontent.com/Amir9eng/expo-local-network/main/docs/ios-iphone.png" alt="Example app on an iPhone showing the permission granted after it was denied in the prompt and then allowed in Settings" width="250">
  <br>
  <sub>Android 17 emulator (target API 37) and an iPhone 15 Pro on iOS 27.2.</sub>
</p>

```tsx
import { Linking } from 'react-native';
import { useLocalNetworkPermission } from 'expo-local-network';

export function FindPrinters() {
  const [permission, requestPermission] = useLocalNetworkPermission({ get: true });

  if (permission?.granted) {
    return <PrinterList />;
  }
  if (permission && !permission.canAskAgain) {
    return <Button title="Allow in Settings" onPress={() => Linking.openSettings()} />;
  }
  return <Button title="Find printers on your network" onPress={requestPermission} />;
}
```

## Installation

```bash
npx expo install expo-local-network
```

Add the config plugin to `app.json`, then rebuild (`npx expo prebuild`, or `npx expo run:ios` / `run:android`):

```json
{
  "expo": {
    "plugins": [
      [
        "expo-local-network",
        {
          "usageDescription": "Find printers on your Wi-Fi network.",
          "bonjourServices": ["_ipp._tcp"]
        }
      ]
    ]
  }
}
```

| Option             | Default                                                                       |                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `usageDescription` | "Allow $(PRODUCT_NAME) to find and connect to devices on your local network." | The text in the iOS prompt. Say what your app does on the network.                                           |
| `bonjourServices`  | `[]`                                                                          | Bonjour types your app browses or advertises. `_expolocalnet._tcp`, which this module uses, is always added. |

The Android permission comes from the module's own manifest, so there's nothing to configure there.

Bare React Native: install [`expo`](https://docs.expo.dev/bare/installing-expo-modules/) first, add the two Info.plist keys yourself (`NSLocalNetworkUsageDescription`, and `_expolocalnet._tcp` in `NSBonjourServices`), then `npx pod-install`. It doesn't work in Expo Go.

## When a prompt is shown

|                                              | `isPermissionRequired()` | Prompt                                                                                                                                                                          |
| -------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **iOS 14+**                                  | `true`                   | Once, the first time the app uses the local network. After that, only the Settings app can change it.                                                                           |
| **Android 17+, app targets API 37**          | `true`                   | Android's "Nearby devices" prompt, since the permission is in that group. Like other permissions it can be asked twice; after a second "Don't allow", `canAskAgain` is `false`. |
| **Android 17+, app targets API 36 or lower** | `false`                  | None. Android grants local network access with INTERNET. Expo SDK 58 targets 36 by default. The functions resolve `granted`.                                                    |
| **Android 16 and earlier**                   | `false`                  | None; the functions resolve `granted`.                                                                                                                                          |
| **Web**                                      | `false`                  | Chrome asks on the first request to a local address. `getPermissionsAsync()` reads Chrome's `local-network-access` permission; other browsers resolve `granted`.                |

## API

### `getPermissionsAsync(): Promise<PermissionResponse>`

The current answer, without a prompt. On iOS it's `undetermined` until `requestPermissionsAsync()` has run once, because reading it on iOS can show the prompt.

### `requestPermissionsAsync(): Promise<PermissionResponse>`

Shows the prompt if the user hasn't answered it, and resolves with their answer.

```ts
type PermissionResponse = {
  status: 'granted' | 'denied' | 'undetermined';
  granted: boolean;
  canAskAgain: boolean; // false: only Settings can change it, see Linking.openSettings()
  expires: 'never';
};
```

### `useLocalNetworkPermission(options?)`

`const [permission, request, get] = useLocalNetworkPermission({ get: true })`. Pass `{ request: true }` to ask on mount.

### `isPermissionRequired(): boolean`

Whether this app has to ask on this device, as in the table above.

### Errors

On iOS the functions reject with `ERR_LOCAL_NETWORK_CHECK` when the check can't run, for example when `_expolocalnet._tcp` is missing from `NSBonjourServices` because the config plugin wasn't added.

## How the iOS check works

The module advertises a Bonjour service of type `_expolocalnet._tcp` and browses for it. If it finds its own service, local network access is granted. If iOS blocks the browser with `PolicyDenied`, it's denied. The first time this runs, iOS shows the prompt. While the prompt is on screen the browser already reports `PolicyDenied`, so the module waits until the app is active again before it decides. The service is stopped as soon as there's an answer.

- `getPermissionsAsync()` waits up to 3 seconds for an answer and reports `denied` if there is none.
- The iOS Simulator doesn't enforce Local Network privacy, so it always reports `granted` there. Test the prompt on a device, in a Release build: in Debug, the dev client connects to Metro over the network and triggers the prompt itself.

## Example app

```bash
git clone https://github.com/Amir9eng/expo-local-network && cd expo-local-network
npm install && cd example && npm install
npx expo run:android --variant release   # or: npx expo run:ios --configuration Release --device
```

The example targets API 37 on Android (with `expo-build-properties`), so Android 17 shows the real prompt.

## Tested

- **Android 17 emulator (API 37), app targeting 37:** the prompt; "Don't allow" twice (`canAskAgain` becomes `false` and later requests don't prompt); allowing it in Settings.
- **iPhone 15 Pro, iOS 27.2.1, Release build:** the prompt with the custom description; "Don't Allow" (`denied`, `canAskAgain` `false`, and `denied` again on the next check); turning it on in Settings (`granted`).
- **iOS 27.3 Simulator:** the Bonjour check reports `granted`, as expected without enforcement.

## License

MIT
