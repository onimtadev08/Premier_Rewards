/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  BackHandler,
  ImageBackground,
  TouchableOpacity,
  View,
} from 'react-native';
import {styles} from '../styles/styles';
import FastImage from 'react-native-fast-image';

interface myProps {
  navigation: any;
}
interface myStates {
  progress: number;
  indeterminate: boolean;
}

class LuckyBoxGameScreen extends React.PureComponent<myProps, myStates> {
  navigation: any;
  backHandler: any;
  constructor(props: any) {
    super(props);
    this.state = {
      progress: 0,
      indeterminate: true,
    };
  }
  componentWillUnmount() {
    this.backHandler.remove();
  }

  // Fetches navigation reference and sets up interval on mount
  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation; // Assuming you're using a class-based navigation solution
  }

  handleBackPress = () => {
    return true;
  };

  render() {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={require('../assets/in-game_bg.png')}
          style={styles.container}>
          <ImageBackground
            source={require('../assets/frame_glow.png')}
            style={[styles.container]}>
            <View>
              <View
                style={{
                  flex: 0.3,
                  flexDirection: 'row',
                  width: '100%',
                  height: '100%',
                }}>
                <ImageBackground
                  source={require('../assets/lucky-pick-logo.png')}
                  style={{width: '100%', height: '70%', marginTop: 100}}
                  resizeMode={FastImage.resizeMode.contain}>
                  <TouchableOpacity
                    style={{
                      width: '100%',
                      height: '100%',
                      alignItems: 'flex-end',
                      paddingEnd: 10,
                    }}>
                    <FastImage
                      source={require('../assets/close_button.png')}
                      style={{width: '20%', height: '20%', marginTop: -30}}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </TouchableOpacity>
                </ImageBackground>
              </View>
              <View style={{flex: 1}}></View>
            </View>
          </ImageBackground>
        </ImageBackground>
      </View>
    );
  }
}
export default LuckyBoxGameScreen;
