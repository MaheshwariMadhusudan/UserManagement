/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import {Amplify} from 'aws-amplify';
import Toast from 'react-native-toast-message';

import {amplifyConfig} from './src/api/amplifyConfig';
import RootNavigator from './src/navigation';

Amplify.configure(amplifyConfig);

function App(): React.JSX.Element {
  return (
    <>
      <RootNavigator />
      <Toast bottomOffset={24} />
    </>
  );
}

export default App;
