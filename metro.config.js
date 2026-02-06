const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Fix "useLatestCallback.default is not a function" on web: react-native-tab-view's
// TabBar uses use-latest-callback, whose ESM/CJS export can break with Metro for web.
// Resolve to a local shim that exports the hook correctly (single CJS export).
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'use-latest-callback') {
    return {
      type: 'sourceFile',
      filePath: path.resolve(__dirname, 'shims/use-latest-callback.js'),
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
