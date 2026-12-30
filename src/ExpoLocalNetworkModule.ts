import { NativeModule, requireNativeModule } from 'expo';

import { ExpoLocalNetworkModuleEvents } from './ExpoLocalNetwork.types';

declare class ExpoLocalNetworkModule extends NativeModule<ExpoLocalNetworkModuleEvents> {
  setValueAsync(value: string): Promise<void>;
}

export default requireNativeModule<ExpoLocalNetworkModule>('ExpoLocalNetwork');
