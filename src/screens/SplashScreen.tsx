import React from 'react';
import { Text, View } from 'react-native';
import { style } from '../Styles/Styles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../Components/Navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface myStates {}

type myProps = NativeStackScreenProps<RootStack, 'SplashScreen'>;
class SplashScreen extends React.Component<myProps, myStates> {
  constructor(props: myProps) {
    super(props);
  }

  componentDidMount() {
    setTimeout(async () => {
      const Login = await AsyncStorage.getItem('Login');
      const MID = await AsyncStorage.getItem('MID');

      if (Login === 'true') {
        this.props.navigation.replace('HomeScreen', {
          PlayerID: MID as string,
        });
      } else {
        this.props.navigation.replace('HomeScreen', { PlayerID: '' });
      }
    }, 3000);
  }
  render() {
    return (
      <View style={style.main_Container}>
        <Text
          style={{
            color: 'black',
            fontSize: 50,
          }}
        >
          SPLASH SCREEN
        </Text>
      </View>
    );
  }
}
export default React.memo(SplashScreen);
