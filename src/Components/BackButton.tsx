import React from 'react';
import { TouchableOpacity } from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { useNavigation } from '@react-navigation/native';
import { navigationRef } from './Navigation';
const BackButton = () => {
  // const navigation = useNavigation();

  return (
    <TouchableOpacity
      style={{ marginLeft: 10, padding: 5 }}
      onPress={() => {
        if (navigationRef.current) {
          navigationRef.current.goBack();
        } else {
          console.warn('Navigation reference is not available');
        }
      }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <FontAwesome6
        name="angle-left"
        size={22}
        color="white"
        iconStyle="solid"
      />
    </TouchableOpacity>
  );
};

export default BackButton;
