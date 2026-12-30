import type { PermissionResponse } from 'expo';

/**
 * Expo's usual permission response: `status` is `granted`, `denied` or `undetermined`, and
 * `canAskAgain` says whether `requestPermissionsAsync()` can still show the prompt.
 */
export type LocalNetworkPermissionResponse = PermissionResponse;
