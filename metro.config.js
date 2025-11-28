// metro.config.js

const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'), // This will handle SVG files
  },
  resolver: {
    // Add SVG as an accepted asset extension
    assetExts: [...getDefaultConfig().resolver.assetExts, 'svg'],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
