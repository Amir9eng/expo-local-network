const { createRunOncePlugin, withInfoPlist } = require('expo/config-plugins');

const pkg = require('./package.json');

// The Bonjour type the module advertises and browses for to read the permission on iOS.
const PROBE_SERVICE = '_expolocalnet._tcp';
const DEFAULT_DESCRIPTION =
  'Allow $(PRODUCT_NAME) to find and connect to devices on your local network.';

/**
 * Adds NSLocalNetworkUsageDescription and the Bonjour service types to Info.plist.
 * The Android permission comes from the module's own manifest.
 *
 * @param {import('expo/config').ExpoConfig} config
 * @param {{ usageDescription?: string, bonjourServices?: string[] }} [options]
 */
function withLocalNetwork(config, options = {}) {
  const { usageDescription, bonjourServices = [] } = options;
  return withInfoPlist(config, (mod) => {
    const plist = mod.modResults;
    plist.NSLocalNetworkUsageDescription =
      usageDescription || plist.NSLocalNetworkUsageDescription || DEFAULT_DESCRIPTION;
    const services = Array.isArray(plist.NSBonjourServices) ? plist.NSBonjourServices : [];
    plist.NSBonjourServices = [...new Set([...services, ...bonjourServices, PROBE_SERVICE])];
    return mod;
  });
}

module.exports = createRunOncePlugin(withLocalNetwork, pkg.name, pkg.version);
