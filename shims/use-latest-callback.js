'use strict';

/**
 * Local shim for use-latest-callback to fix "useLatestCallback.default is not a function"
 * on Metro web (react-native-tab-view / TabBar). The package's ESM/CJS interop can break
 * when Metro bundles for web; this file exports a single function so require() gets it directly.
 */
var React = require('react');

function useLatestCallback(callback) {
  var ref = React.useRef(callback);
  var latestCallback = React.useRef(function latestCallback() {
    var args = [];
    for (var i = 0; i < arguments.length; i++) {
      args[i] = arguments[i];
    }
    return ref.current.apply(this, args);
  }).current;

  React.useLayoutEffect(function () {
    ref.current = callback;
  });

  return latestCallback;
}

module.exports = useLatestCallback;
