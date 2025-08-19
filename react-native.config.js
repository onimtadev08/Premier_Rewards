module.exports = {
  assets: ['./assets/fonts'],
  project: {
    ios: {},
    android: {},
  },
  reactNative: {
    enableFabric: true, // Enable Fabric for the new rendering system
    // enableTurboModules: true, // Optionally enable TurboModules for optimized native modules
  },
  dependencies: {
    'react-native-worklets-core': {
      platforms: {
        android: {
          sourceDir: '../node_modules/react-native-worklets-core/android',
          packageImportPath: 'import com.swmansion.worklets.WorkletsPackage;',
        },
      },
    },
    // If you have another conflicting worklets package, disable its autolinking
    // Replace 'other-worklets-package' with the actual package name causing conflict
    // You can find this by running: npm ls | grep worklets
    /*
    'conflicting-worklets-package-name': {
      platforms: {
        android: null, // Disable Android platform autolinking
      },
    },
    */
  },
};
