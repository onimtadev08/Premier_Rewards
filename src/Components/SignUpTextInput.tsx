/* eslint-disable react-native/no-inline-styles */
//import liraries
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React from 'react';
import { View, StyleSheet, TextInput as NativeTextInput } from 'react-native';

// create a component
const SignUpTextInput = (props: any) => {
  React.useEffect(() => {
    setTimeout(() => {}, 500);
  }, [props.showError]);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <View style={styles.container}>
        <View
          style={{
            flexDirection: 'row',
            width: '100%',
            height: '100%',
            alignItems: 'center',
          }}
        >
          <NativeTextInput
            onFocus={props.onFocus}
            editable={props.editable === undefined ? true : false}
            style={{
              flex: 1,
              color: 'black',
              height: '100%',
              textAlign: 'center',

              fontSize: 16,
            }}
            keyboardType={
              props.keyboardType === undefined ? 'default' : props.keyboardType
            }
            onChangeText={text => {
              props.onChangeText(text);
            }}
            value={props.value === null ? '' : props.value}
            secureTextEntry={props.secureTextEntry || false}
          />
          {props.showError ? (
            <FontAwesome6
              style={{}}
              name="circle-info"
              size={20}
              iconStyle="solid"
              color={'red'}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
};

// define your styles
const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    height: 50,
    backgroundColor: 'white',
  },
});

//make this component available to the app
export default SignUpTextInput;
