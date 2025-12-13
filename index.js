/**
 * @format
 */
// Polyfill for Node.js modules
import './polyfills';

import 'react-native-gesture-handler';

// if (__DEV__) {
//   require('react-native-worklets/core').thread.local.setDisableSync(true);
// }
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
console.error = (e) => {
    console.log("❌ ERROR =>", e);
};
AppRegistry.registerComponent(appName, () => App);
