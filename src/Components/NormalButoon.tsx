/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Loginnow from '../images/svg/Loginnow.svg';

interface NormalButtonProps {
  title: string;
  onPress: () => void;
}
const NormalButton: React.FC<NormalButtonProps> = ({ title, onPress }) => {
  return (
    <View style={{ width: '50%', alignItems: 'center' }}>
      <TouchableOpacity
        style={{
          height: '100%',

          justifyContent: 'center',
          alignItems: 'center',
        }}
        onPress={onPress}
      >
        <Loginnow width={200} height={100} />
        <Text
          style={{
            position: 'absolute',
            textAlign: 'center',
            fontFamily: 'Ubuntu-Regular',
            width: '100%',
            fontSize: 20,
            color: 'white',
          }}
        >
          {title}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
export default React.memo(NormalButton);
