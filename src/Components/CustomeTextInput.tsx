/* eslint-disable react-native/no-inline-styles */
import React, {FC} from 'react';
import {StyleProp, ViewStyle} from 'react-native';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  Keyboard,
} from 'react-native';

interface CustomeTextInputProps extends TextInputProps {
  disable?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

const CustomeTextInput: FC<CustomeTextInputProps> = props => {
  const {disable, containerStyle, style, ...restProps} = props;

  return (
    <View
      pointerEvents={disable ? 'none' : 'auto'}
      style={[styles.mainContainer, containerStyle]}>
      <TextInput
        placeholderTextColor={'#63666b'}
        onSubmitEditing={() => Keyboard.dismiss()}
        style={[styles.textInput, style]}
        {...restProps}
      />
    </View>
  );
};

export default CustomeTextInput;

const styles = StyleSheet.create({
  mainContainer: {
    justifyContent: 'center',
    borderRadius: 5,
    backgroundColor: '#E8E8E8',
    width: 273,
  },
  textInput: {
    borderRadius: 5,
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 15,
    fontFamily: 'Asap-Regular',
    color: '#000',
    textAlignVertical: 'center',
  },
});
