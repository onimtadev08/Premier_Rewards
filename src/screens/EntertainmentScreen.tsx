/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  Keyboard,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import CardView from 'react-native-cardview';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { interpolate, withDelay } from 'react-native-reanimated';
import Carousel, { TAnimationStyle } from 'react-native-reanimated-carousel';

import { GetEvents } from '../api/Api.tsx';
import { ColorFirst } from '../data/data.tsx';
import FastImage from 'react-native-fast-image';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

const { width: screenWidth } = Dimensions.get('window');
const { height: screenHeight } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;

  showOtpMsg: boolean;

  Tags: string[];
  Images: string[];
}

interface myProps {
  navigation: any;
  router: any;
}

interface CustomSlideProps {
  index: number;
  item: string;
  style: any;
  width: number;
}

const scale = 0.8;
const PAGE_WIDTH = screenWidth * scale;
const PAGE_HEIGHT = 240 * scale;

class EntertainmentScreen extends Component<myProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;

  constructor(props: any) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();
    this.state = {
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,

      Tags: [
        'European dancing',
        'Belly dancing',
        'Pole dancing',
        'Body building show',
        'Traditional dancing',
      ],
      Images: [],
    };
  }

  componentWillUnmount() {
    this.backHandler.remove();
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    this.MainHomeLoad();
  }

  handleBackPress = () => {
    return true;
  };

  showMessageDialog = (
    type: 'success' | 'error' | 'info' | 'confirmation',
    message: string,
  ) => {
    this.setState({
      showMessage: true,
      messageType: type,
      messageText: message,
    });
  };

  // Helper method to hide message
  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  // Handle message button press
  handleMessagePress = () => {
    this.hideMessage();
  };
  async MainHomeLoad() {
    this.setState({ isLoading: true });
    try {
      const result: any = await GetEvents();
      if (result.strRturnRes) {
        let img: string[] = [];
        for (let index = 0; index < result.data.length; index++) {
          const element = result.data[index].Url;
          img.push(element);
        }
        this.setState({
          isLoading: false,
          Images: img,
        });
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Please try again',
        });
      }
    } catch (error) {
      this.setState({
        isLoading: false,
        showMessage: true,
        messageType: 'error',
        messageText: 'Server Connection error',
      });
    } finally {
    }
  }

  handleLogin = () => {
    this.navigation.navigate('SignUp');
  };

  // Using the exact same animation style from HomeScreen
  animationStyle: TAnimationStyle = (value: number) => {
    'worklet';

    const zIndex = Math.round(interpolate(value, [-1, 0, 1], [10, 15, 25]));
    const scale = interpolate(value, [-1, 0, 1], [1.25, 1, 0.25]);
    const opacity = interpolate(value, [-0.75, 0, 1], [0.5, 1, 0]);

    return {
      transform: [{ scale }],
      zIndex,
      opacity,
    };
  };

  render(): React.ReactNode {
    const styles = StyleSheet.create({
      safeArea: {
        backgroundColor: 'white',
        flex: 1,
      },
      container: {
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: ColorFirst,
      },
      scrollView: {
        width: screenWidth,
      },
      image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
      },
      backgroundContainer: {
        backgroundColor: 'white',
        //position: 'absolute',
      },
      overlay: {
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
        opacity: 1,
        width: '100%',
      },
      logo: {
        backgroundColor: 'rgba(0,0,0,0)',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: Platform.OS === 'ios' ? '100%' : '100%',
      },
      backdrop: {
        flex: 1,
        width: '100%',
        resizeMode: 'cover',
      },
      headline: {
        fontSize: 18,
        textAlign: 'center',
        backgroundColor: 'black',
        color: 'white',
      },
      slider: { backgroundColor: '#000', height: 350 },
      content1: {
        width: '100%',
        height: 50,
        marginBottom: 10,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
      },
      content2: {
        width: '100%',
        height: 100,
        marginTop: 10,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
      },
      contentText: { color: '#fff' },
      buttons: {
        zIndex: 1,
        height: 15,
        marginTop: -25,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
      },
      button: {
        margin: 3,
        width: 15,
        height: 15,
        opacity: 0.9,
        alignItems: 'center',
        justifyContent: 'center',
      },
      buttonSelected: {
        opacity: 1,
        color: 'red',
      },
      customSlide: {
        backgroundColor: 'green',
        alignItems: 'center',
        justifyContent: 'center',
      },
      customImage: {
        width: 100,
        height: 100,
      },
      tagContainer: {
        marginStart: 20,
        marginEnd: 20,
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 10,
      },
      tagWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
        marginRight: 5,
      },
      tag: {
        backgroundColor: '#FFCE6C',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
      },
      tagText: {
        color: 'black',
        fontSize: 16,
        margin: 10,
        fontFamily: 'SFPRODISPLAYREGULAR',
      },
    });

    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.safeArea}>
          {/* <View style={{zIndex: 10}}>
                <TopNav
                  navigation={this.props.navigation}
                  titel={''}
                  BackToHome={true}
                  BackButton={true}
                  isMarquee={true}
                  Tags={this.state.Tags}
                />
              </View> */}

          <View style={{ flex: 1, flexDirection: 'row' }}>
            <CardView
              style={{
                flex: 1,
                flexDirection: 'column',
                borderRadius: 20,
                width: '100%',
                marginLeft: 10,
              }}
              cardElevation={20}
              cardMaxElevation={10}
              cornerRadius={20}
            >
              {this.state.Images.length > 0 && (
                <Carousel
                  autoPlay={true}
                  autoPlayInterval={3000}
                  loop
                  style={{
                    left: -10,
                    borderRadius: 3,
                    backgroundColor: 'transparent',
                  }}
                  width={screenWidth}
                  height={screenHeight - 160}
                  data={this.state.Images}
                  renderItem={({ index }) => {
                    return (
                      <View key={index} style={{ width: screenWidth }}>
                        <View style={styles.backgroundContainer}>
                          {/* <Image
                                  blurRadius={6}
                                  source={{uri: this.state.Images[index]}}
                                  style={styles.backdrop}
                                /> */}
                        </View>
                        <View style={styles.overlay}>
                          <FastImage
                            style={styles.logo}
                            source={{
                              uri: this.state.Images[index],
                              priority: FastImage.priority.normal,
                            }}
                            resizeMode={FastImage.resizeMode.contain}
                          />
                        </View>
                      </View>
                    );
                  }}
                  customAnimation={this.animationStyle}
                />
              )}
            </CardView>
          </View>

          <MessageBox
            visible={this.state.showMessage}
            message={this.state.messageText}
            type={this.state.messageType}
            onPress={this.handleMessagePress}
          />
          {this.state.isLoading ? (
            <Loader isShow={this.state.isLoading} />
          ) : null}
        </View>
      </GestureHandlerRootView>
    );
  }
}

export default EntertainmentScreen;
