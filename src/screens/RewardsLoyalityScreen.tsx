/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  BackHandler,
  Keyboard,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { ColorFirst, ColorTherd, MainFont } from '../data/data.tsx';
import { PlayerStatus, fetchUpgradeDowngradeMessage } from '../api/Api.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThousandSeparator } from '../utilitis/utilities.ts';
import FastImage from 'react-native-fast-image';
import Logo from '../images/svg/Logo.svg';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

const { width: screenWidth } = Dimensions.get('window');
//const {height: screenHeight} = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  showApiSuccsess: boolean;
  showApiSuccsessMsg: string;
  page_title: string;
  page_description: any[];
  banner_img: string;
  Partners: Partner[];
  ShoppingCredit: string;
  result: any;
  UpgradeDowngradeMessage: any;
  Cards: Card[];
}

interface Card {
  Name: string;
  Points: string;
  ImgUrl: number; // require() returns a number for local images
  Number: string;
}

interface myProps {
  navigation: any;
  route: any;
  Page: number;
}

interface Partner {
  hp: string;
  Des: string;
  URL: string;
}

class RewardLoyalityScreen extends Component<myProps, myStates> {
  // Assuming navigation is passed as a prop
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
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      page_title: '',
      page_description: [],
      banner_img: '',
      Partners: [],
      ShoppingCredit: '0.0',
      result: [],
      UpgradeDowngradeMessage: [],
      Cards: [
        {
          Name: 'CLASSIC',
          ImgUrl: require('../images/Cards/classic.png'),
          Points: '(0-1,499 POINTS)',
          Number: '01',
        },
        {
          Name: 'SILVER',
          ImgUrl: require('../images/Cards/silver.png'),
          Points: '(1,500-4,999 POINTS)',
          Number: '02',
        },
        {
          Name: 'GOLD',
          ImgUrl: require('../images/Cards/gold.png'),
          Points: '(6,000-24,999 POINTS)',
          Number: '03',
        },
        {
          Name: 'PLATINUM',
          ImgUrl: require('../images/Cards/plat.png'),
          Points: '25,000-74,999 POINTS)',
          Number: '04',
        },
        {
          Name: 'DIAMOND',
          ImgUrl: require('../images/Cards/diamond.png'),
          Points: '(75,000-49,999 POINTS)',
          Number: '05',
        },
        {
          Name: 'INFINITY',
          ImgUrl: require('../images/Cards/infinity.png'),
          Points: '(500,000 POINTS & ABOVE)',
          Number: '06',
        },
      ],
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
    this.getPlayerStatus();
  }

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

  async getPlayerStatus() {
    this.setState({
      isLoading: true,
    });

    try {
      const MID = (await AsyncStorage.getItem('MID')) as string;

      const result: any = await PlayerStatus(MID);

      if (result.strRturnRes) {
        this.getUpgradeDowngradeMessage();

        this.setState({
          result: result,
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
  async getUpgradeDowngradeMessage() {
    try {
      const MID = (await AsyncStorage.getItem('MID')) as string;

      const result: any = await fetchUpgradeDowngradeMessage(MID);

      if (result.strRturnRes) {
        this.setState({
          isLoading: false,
          UpgradeDowngradeMessage: result,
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

  handleBackPress = () => {
    return true;
  };

  render(): React.ReactNode {
    const styles = StyleSheet.create({
      safeArea: {
        backgroundColor: 'rgba(0,0,0,0.0)',
        flex: 1,
      },
      container: {
        flex: 1,
        width: '100%',
        height: '100%',
      },

      mainView: {
        marginBottom: 10,
        flex: 1,
      },
      scrollView: {
        flex: 1,
      },
      columnCenter: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
      },
      goldLine: {
        width: '100%',
        height: 1,
        alignSelf: 'center',
        marginBottom: 10,
        marginTop: 10,
      },
      fastImageBanner: {
        marginTop: 20,
        marginBottom: 20,
        height: 150,
        width: 200,
      },
      rewardsText: {
        marginBottom: 10,
        marginTop: 10,
        color: ColorFirst,
        fontSize: 18,
        textAlign: 'center',
        marginStart: 20,
        marginEnd: 20,
        fontWeight: 'bold',
        fontFamily: MainFont,
      },
      messageText: {
        marginBottom: 10,
        marginTop: 10,
        color: 'black',
        fontSize: 18,
        textAlign: 'center',
        marginStart: 20,
        marginEnd: 20,
        fontFamily: MainFont,
      },
      cardWrapper: {
        width: '100%',
      },
      cardRow: {
        flexDirection: 'row',
      },
      cardNumberCircle: {
        marginStart: 20,
        backgroundColor: ColorFirst,
        width: 30,
        height: 30,
        borderRadius: 30,
        justifyContent: 'center',
        marginEnd: 20,
      },
      cardNumberText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: MainFont,
      },
      cardName: {
        color: 'black',
        fontSize: 16,
        marginEnd: 20,
        fontFamily: MainFont,
      },
      cardPoints: {
        color: 'black',
        fontSize: 16,
        fontFamily: MainFont,
      },
      cardImage: {
        width: '100%',
        height: 100,
        alignItems: 'center',
      },
      cardLine: {
        width: '100%',
        height: 1,
        alignSelf: 'center',
        marginBottom: 20,
        marginTop: 20,
      },
      bottomNavWrapper: {
        zIndex: 1,
        left: 0,
        bottom: 0,
        right: 0,
        position: 'absolute',
        height: '15%',
        backgroundColor: ColorTherd,
      },
    });

    return (
      <View style={styles.container}>
        <View style={styles.mainView}>
          <ScrollView style={styles.scrollView}>
            <View style={styles.columnCenter}>
              <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                colors={[ColorFirst, 'gold', ColorFirst]}
                style={styles.goldLine}
              />

              <FastImage
                source={
                  this.state.result.strCurrentURL_1
                    ? {
                        uri: this.state.result.strCurrentURL_1,
                        priority: FastImage.priority.normal,
                      }
                    : Logo
                }
                style={
                  this.state.result.strCurrentURL_1
                    ? styles.fastImageBanner
                    : [
                        styles.fastImageBanner,
                        { width: 100, height: 100, alignSelf: 'center' }, // smaller for Blogo
                      ]
                }
                resizeMode="contain"
              />

              <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                colors={[ColorFirst, 'gold', ColorFirst]}
                style={styles.goldLine}
              />

              <Text style={styles.rewardsText}>
                REWARDS{' '}
                {ThousandSeparator(
                  this.state.UpgradeDowngradeMessage.CurrentRewards,
                )}
              </Text>

              <Text style={styles.messageText}>
                {this.state.UpgradeDowngradeMessage.strMsg}
              </Text>

              <LinearGradient
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                colors={[ColorFirst, 'gold', ColorFirst]}
                style={styles.goldLine}
              />

              {this.state.Cards.map((data, index) => (
                <View key={index} style={styles.cardWrapper}>
                  <View style={styles.cardRow}>
                    <View style={styles.cardNumberCircle}>
                      <Text style={styles.cardNumberText}>{data.Number}</Text>
                    </View>
                    <Text style={styles.cardName}>{data.Name}</Text>
                    <Text style={styles.cardPoints}>{data.Points}</Text>
                  </View>
                  <FastImage
                    key={index}
                    source={data.ImgUrl}
                    style={styles.cardImage}
                    resizeMode={FastImage.resizeMode.contain}
                  />

                  <LinearGradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    colors={[ColorFirst, 'gold', ColorFirst]}
                    style={styles.cardLine}
                  />
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
        {this.state.isLoading ? <Loader isShow={this.state.isLoading} /> : null}
      </View>
    );
  }
}

export default React.memo(RewardLoyalityScreen);
