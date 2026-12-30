import { NativeModule, requireNativeModule } from 'expo';

import type { LocalNetworkPermissionResponse } from './ExpoLocalNetwork.types';

declare class ExpoLocalNetworkModule extends NativeModule {
  isPermissionRequired(): boolean;
  getPermissionsAsync(): Promise<LocalNetworkPermissionResponse>;
  requestPermissionsAsync(): Promise<LocalNetworkPermissionResponse>;
}

export default requireNativeModule<ExpoLocalNetworkModule>('ExpoLocalNetwork');
