// Reexport the native module. On web, it will be resolved to ExpoLocalNetworkModule.web.ts
// and on native platforms to ExpoLocalNetworkModule.ts
export { default } from './ExpoLocalNetworkModule';
export * from './ExpoLocalNetwork.types';
