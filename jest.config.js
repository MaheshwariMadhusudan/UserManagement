module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@react-native-community|@aws-amplify|aws-amplify|uuid|react-native-get-random-values)/)',
  ],
  moduleNameMapper: {
    '^react-native-pager-view$':
      '<rootDir>/__mocks__/react-native-pager-view.tsx',
  },
};
