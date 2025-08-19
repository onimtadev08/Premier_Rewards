/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { BackHandler, ImageBackground, Text, View } from 'react-native';
import { styles } from '../styles/styles';
import FastImage from 'react-native-fast-image';
import * as Progress from 'react-native-progress';
import { LuckyBoxLoadingProps } from '../../../../Components/Navigation';

interface myStates {
  progress: number;
  indeterminate: boolean;
  loadingDescription: string;
}

class LuckyBoxGameScreenLoading extends React.PureComponent<
  LuckyBoxLoadingProps,
  myStates
> {
  navigation: any;
  backHandler: any;
  constructor(props: any) {
    super(props);
    this.state = {
      progress: 0,
      indeterminate: false,
      loadingDescription: 'LOADING...',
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
    this.progressBar();
  }

  handleBackPress = () => {
    return true;
  };

  progressBar() {
    let interval: ReturnType<typeof setInterval>;
    const timer = setTimeout(() => {
      this.setState({ indeterminate: false });
      interval = setInterval(() => {
        this.setState(
          prevProgress => ({
            progress: Math.min(1, prevProgress.progress + Math.random() / 5),
          }),
          () => {
            if (this.state.progress === 1) {
              clearTimeout(timer);
              clearInterval(interval);
              this.navigation.replace('LuckyBoxGameScreen');
            } else {
              this.setState({
                loadingDescription: `${(this.state.progress * 100).toFixed(
                  0,
                )}%`,
              });
            }
          },
        );
      }, 300);
    }, 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }

  render() {
    return (
      <View style={styles.container}>
        <ImageBackground
          source={require('../assets/load_bg.png')}
          style={styles.container}
        >
          <FastImage
            source={require('../assets/gif/lucky-pick-logo.gif')}
            style={{ width: '70%', height: '90%', marginTop: -300 }}
            resizeMode={FastImage.resizeMode.contain}
          />
          <Progress.Bar
            animationConfig={{ bounciness: 0, speed: 1, type: 'spring' }}
            borderColor="black"
            width={300}
            height={10}
            color={'#FFC107'}
            unfilledColor="black"
            style={{}}
            progress={this.state.progress}
            indeterminate={this.state.indeterminate}
          />

          <View style={{ flexDirection: 'row' }}>
            <Text
              style={{
                flex: 1,
                color: '#FFC107',
                fontSize: 16,
                marginTop: 10,
                textAlign: 'center',
                fontFamily: 'Koulen-Regular',
              }}
            >
              {this.state.loadingDescription}
            </Text>
          </View>
        </ImageBackground>
      </View>
    );
  }
}
export default React.memo(LuckyBoxGameScreenLoading);
