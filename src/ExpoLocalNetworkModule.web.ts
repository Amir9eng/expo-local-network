import { registerWebModule, NativeModule } from 'expo';

import { ExpoLocalNetworkModuleEvents } from './ExpoLocalNetwork.types';

class ExpoLocalNetworkModule extends NativeModule<ExpoLocalNetworkModuleEvents> {
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
}

export default registerWebModule(ExpoLocalNetworkModule, 'ExpoLocalNetworkModule');
