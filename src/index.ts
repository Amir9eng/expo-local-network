import { createPermissionHook } from 'expo';

import type { LocalNetworkPermissionResponse } from './ExpoLocalNetwork.types';
import ExpoLocalNetworkModule from './ExpoLocalNetworkModule';

export * from './ExpoLocalNetwork.types';

/**
 * Whether this app must ask before reaching devices on the local network: always on iOS 14 and
 * later, and on Android 17 and later when the app targets API 37. Elsewhere the get and request
 * functions resolve `granted` without a prompt.
 */
export function isPermissionRequired(): boolean {
  return ExpoLocalNetworkModule.isPermissionRequired();
}

/**
 * The current permission, without showing a prompt. On iOS it's `undetermined` until
 * `requestPermissionsAsync()` has been called once.
 */
export function getPermissionsAsync(): Promise<LocalNetworkPermissionResponse> {
  return ExpoLocalNetworkModule.getPermissionsAsync();
}

/**
 * Shows the system prompt if the user hasn't answered it yet, and resolves with their answer.
 * After a denial, only the Settings app can change it: see `Linking.openSettings()`.
 */
export function requestPermissionsAsync(): Promise<LocalNetworkPermissionResponse> {
  return ExpoLocalNetworkModule.requestPermissionsAsync();
}

/**
 * `const [status, request] = useLocalNetworkPermission()`. Pass `{ get: true }` to read the
 * status on mount, or `{ request: true }` to ask on mount.
 */
export const useLocalNetworkPermission = createPermissionHook({
  getMethod: getPermissionsAsync,
  requestMethod: requestPermissionsAsync,
});
