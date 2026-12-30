import { NativeModule, PermissionStatus, registerWebModule } from 'expo';

import type { LocalNetworkPermissionResponse } from './ExpoLocalNetwork.types';

function response(status: PermissionStatus): LocalNetworkPermissionResponse {
  return {
    status,
    granted: status === PermissionStatus.GRANTED,
    canAskAgain: status !== PermissionStatus.DENIED,
    expires: 'never',
  };
}

// Chrome's Local Network Access permission. Browsers without it don't restrict local requests.
async function queryBrowser(): Promise<LocalNetworkPermissionResponse> {
  try {
    const result = await navigator.permissions.query({
      name: 'local-network-access' as PermissionName,
    });
    if (result.state === 'granted') return response(PermissionStatus.GRANTED);
    if (result.state === 'denied') return response(PermissionStatus.DENIED);
    return response(PermissionStatus.UNDETERMINED);
  } catch {
    return response(PermissionStatus.GRANTED);
  }
}

class ExpoLocalNetworkModule extends NativeModule {
  isPermissionRequired(): boolean {
    return false;
  }
  getPermissionsAsync() {
    return queryBrowser();
  }
  // The browser asks on the first request to a local address; it can't be asked for up front.
  requestPermissionsAsync() {
    return queryBrowser();
  }
}

export default registerWebModule(ExpoLocalNetworkModule, 'ExpoLocalNetworkModule');
