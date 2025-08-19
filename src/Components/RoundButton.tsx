/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Login from '../images/svg/Login.svg';
import { MainFont } from '../data/data';

interface NormalButtonProps {
  title: string;
  onPress: () => void;
}
const RoundButton: React.FC<NormalButtonProps> = ({ title, onPress }) => {
  return (
    <TouchableOpacity
      style={{
        justifyContent: 'center',
        alignItems: 'center',
      }}
      onPress={onPress}
    >
      <Login width={185} height={70} />
      <Text
        style={{
          position: 'absolute',
          textAlign: 'center',
          fontFamily: MainFont,
          width: '100%',
          fontSize: 20,
          color: 'white',
          justifyContent: 'center',
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};
export default React.memo(RoundButton);
