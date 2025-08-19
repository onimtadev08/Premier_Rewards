/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import NormalButoon from './NormalButoon';

interface myProps {
  onClick: () => void;
}
const LoginComponent: React.FC<myProps> = ({ onClick }) => {
  return (
    <View
      style={{
        flex: 1,
        width: '100%',
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <FastImage
        style={{ height: '100%', width: '100%', position: 'absolute' }}
        source={require('../images/LoginImage.jpeg')}
        resizeMode={FastImage.resizeMode.contain}
      />
      <View
        style={{
          width: '100%',
          height: '25%',

          alignItems: 'center',
        }}
      >
        <NormalButoon title={'LOGIN NOW'} onPress={onClick} />
      </View>
    </View>
  );
};

export default React.memo(LoginComponent);
