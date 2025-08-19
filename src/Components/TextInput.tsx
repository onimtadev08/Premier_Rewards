/* eslint-disable react-native/no-inline-styles */
//import liraries
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React from 'react';
import { View, StyleSheet, TextInput as NativeTextInput } from 'react-native';

// create a component
const TextInput = (props: any) => {
  React.useEffect(() => {
    setTimeout(() => {}, 500);
  }, [props.showError]);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {/* <View style={{ flexDirection: 'row', marginTop: 20, width: '100%', marginLeft: 30 }}>
                <Text style={{ flex: 2.5, color: 'white', fontSize: 14, fontWeight: 'bold', textAlign: 'left' }}>{props.fieldName}</Text>
            </View> */}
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
            placeholderTextColor={'gray'}
            placeholder={props.fieldName}
            editable={props.editable === undefined ? true : false}
            style={{
              flex: 1,
              color: 'black',
              height: '100%',
              textAlign: 'center',

              fontSize: 18,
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
            <MaterialIcons
              style={{}}
              name="error-outline"
              size={25}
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
    height: '75%',

    borderColor: 'black',
    borderWidth: 2,
    borderRadius: 5,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

//make this component available to the app
export default TextInput;
