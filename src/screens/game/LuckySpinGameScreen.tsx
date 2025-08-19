/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ImageBackground,
  Text,
} from 'react-native';
import LuckyWheel from 'react-native-lucky-wheel';
import WiningComponent from './components/WiningComponent.tsx';
import FastImage from 'react-native-fast-image';
import Sound from 'react-native-sound';
import Animated from 'react-native-reanimated';
import LuckySpinRecentWin from './components/LuckySpinRecentWin.tsx';
import { LuckySpinGameWinnings } from '../../model/model.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getLuckySpinChance,
  postLuckySpinWinnings,
} from '../../api/GameApi.tsx';
import MessageBox from '../../Components/MessageBox.tsx';
import { LuckySpinGameProps } from '../../Components/Navigation.tsx';

const { width: screenWidth } = Dimensions.get('window');

// Move FastImage creation outside the component
//const FastImage = Animated.createAnimatedComponent(FastImage);

interface myStates {
  winnerIndex: number;
  isImageMode: boolean;
  isEndlessSpinningOn: boolean;
  isShowWin: boolean;
  Wininnings: number;
  currentSpinCount: number;
  totalSpins: number;
  spinResults: number[];
  totalWinnings: number;
  hasExtraChance: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  extraChanceSpins: number[]; // Track which spins were extra chances
}

class LuckySpinGameScreen extends Component<LuckySpinGameProps, myStates> {
  // Assuming navigation is passed as a prop
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  wheelRef: React.RefObject<LuckyWheel>;
  click_sound: any;
  background_sound: any;
  backHandler: any;
  winningTimeout: NodeJS.Timeout | null = null; // Add timeout reference

  constructor(props: any) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();
    this.state = {
      winnerIndex: 0,
      isImageMode: true,
      isEndlessSpinningOn: false,
      isShowWin: false,
      Wininnings: 0,
      currentSpinCount: 0,
      totalSpins: 0,
      spinResults: [],
      showMessage: false,
      messageType: 'info',
      messageText: '',
      totalWinnings: 0,
      hasExtraChance: false,
      extraChanceSpins: [], // Initialize empty array
    };
    this.wheelRef = React.createRef<LuckyWheel>();
  }

  // Function to generate random winner index between 0-15
  generateRandomWinnerIndex = (): number => {
    return Math.floor(Math.random() * 16); // Returns 0-15
  };

  componentWillUnmount() {
    if (this.backHandler) {
      this.backHandler.remove();
    }
    // Clear timeout if component unmounts
    if (this.winningTimeout) {
      clearTimeout(this.winningTimeout);
    }
    // Clean up sounds
    if (this.click_sound) {
      this.click_sound.release();
    }
    if (this.background_sound) {
      this.background_sound.release();
    }
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;

    this.initSounds();
    this.getSpinChances();
  }

  async getSpinChances() {
    try {
      const result = await getLuckySpinChance();
      console.log('getLuckySpinChance', result);

      if (result.data.success) {
        this.setState({
          totalSpins: result.data.RemainingSpinCount,
        });
      } else {
        console.log('RemainingSpinCount', result.data.RemainingSpinCount);
        this.showMessageDialog('error', result.data.message);
      }
    } catch (error) {
      this.showMessageDialog('error', 'Server Connection Error');
    }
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

  initSounds() {
    this.click_sound = new Sound('click.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        console.log('Error loading click sound:', error);
        return;
      }
    });

    this.background_sound = new Sound(
      'backgorund.mp3',
      Sound.MAIN_BUNDLE,
      error => {
        if (error) {
          console.log('Error loading background sound:', error);
          return;
        }

        // Play the sound with an onEnd callback
        this.background_sound.play((success: any) => {
          if (success) {
            console.log('Background sound played successfully');
          } else {
            console.log('Background sound playback failed');
          }
        });
      },
    );
  }

  // Handle spin completion
  handleSpinComplete = async (winner: any) => {
    // Check if winner index is 8 (extra chance)
    const isExtraChance = this.state.winnerIndex === 8;

    if (isExtraChance) {
      // Handle extra chance logic here
      console.log('Extra chance won!');
    } else {
      try {
        const MID = await AsyncStorage.getItem('MID');

        // Map spin results to FSpin, SSpin, TSpin
        const data: LuckySpinGameWinnings = {
          MID: MID as string,
          WinAmount: winner.value,
          LocalDateTime: new Date(Date.now()).toISOString(),
        };

        const result = await postLuckySpinWinnings(data);
        console.log('result', result);

        if (result.success) {
          const newSpinResults = [...this.state.spinResults, winner.value];

          this.setState(
            {
              spinResults: newSpinResults,
              totalSpins: result.data.RemainingSpinCount,
            },
            () => {
              console.log('totalSpins:', this.state.totalSpins);
              console.log(result);
              const total = this.state.spinResults.reduce(
                (accumulator: number, currentValue: number) => {
                  return accumulator + currentValue;
                },
                0,
              );
              if (result.data.RemainingSpinCount === 0) {
                this.winningTimeout = setTimeout(() => {
                  this.setState({
                    isShowWin: true,
                    Wininnings: total,
                  });
                }, 2000);
              }
            },
          );
        } else {
          if (result.data?.message) {
            console.log('result.data.message');
            this.showMessageDialog('error', result.data.message);
          } else {
            console.log('result.data');
            this.showMessageDialog('error', 'Server Connection Error');
          }
        }
      } catch (error) {
        console.log('Error in handleSpinComplete:', error);
        this.showMessageDialog(
          'error',
          'An error occurred while processing your spin',
        );
      }
    }
  };

  // Reset game for new round
  resetGame = () => {
    // Clear any existing timeout
    if (this.winningTimeout) {
      clearTimeout(this.winningTimeout);
      this.winningTimeout = null;
    }

    this.setState({
      currentSpinCount: 0,
      spinResults: [],
      totalWinnings: 0,
      isShowWin: false,
      hasExtraChance: false,
      extraChanceSpins: [], // Reset extra chance tracking
    });
  };

  // Check if spin button should be disabled
  isSpinDisabled = () => {
    return this.state.totalSpins === 0;
  };

  render(): React.ReactNode {
    const remainingSpins =
      this.state.totalSpins -
      this.state.currentSpinCount +
      (this.state.hasExtraChance ? 1 : 0);

    return (
      <ImageBackground
        source={require('./assets/LuckySpin/in-game_bg.png')}
        resizeMode="cover"
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-around',
        }}
      >
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
        {!this.state.isShowWin ? null : (
          <WiningComponent
            WiningAmount={this.state.Wininnings}
            onRetry={(): void => {
              this.resetGame();
            }}
          />
        )}

        <View
          style={{
            width: '100%',
            height: '20%',
            marginTop: 60,
            alignItems: 'flex-end',
            justifyContent: 'flex-start',
            zIndex: 1,
          }}
        >
          <FastImage
            style={{
              marginTop: -50,
              width: '100%',
              height: '100%',
              position: 'absolute',
            }}
            source={require('./assets/LuckySpin/LUCKY-SPIN.gif')}
            resizeMode={FastImage.resizeMode.contain}
          />
          <TouchableOpacity
            onPress={() => {
              if (this.background_sound) {
                this.background_sound.release();
              }
              this.navigation.goBack();
            }}
            style={{ width: 40, height: 40, marginRight: 10, marginTop: -10 }}
          >
            <FastImage
              source={require('./LuckyBoxGame/assets/close_button.png')}
              style={{
                width: '100%',
                height: '100%',
              }}
              resizeMode={FastImage.resizeMode.stretch}
            />
          </TouchableOpacity>
        </View>

        <View
          style={{
            top: -50,
            height: 100,
            width: 300,
            justifyContent: 'flex-start',
            marginBottom: 50,
          }}
        >
          <Text
            style={{
              color: 'gold',
              fontSize: 20,
              fontWeight: 'bold',
              textAlign: 'center',
              marginBottom: 10,
            }}
          >
            Spin Chances : {this.state.totalSpins}
          </Text>
          <LuckySpinRecentWin
            winings={this.state.spinResults.map((amount, index) => ({
              Amount: amount,
              id: index,
              time: new Date().toISOString(),
            }))}
            totalWinnings={this.state.totalWinnings}
            extraChanceSpins={this.state.extraChanceSpins} // Pass extra chance spins
          />
        </View>

        <View
          style={{
            alignItems: 'center',
            justifyContent: 'flex-start',
            top: -80,
          }}
        >
          <FastImage
            style={{
              width: '100%',
              top: 13,
              height: '115%',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
            }}
            source={require('./assets/LuckySpin/spinBack.png')}
            resizeMode={FastImage.resizeMode.contain}
          />

          <LuckyWheel
            ref={this.wheelRef}
            slices={
              this.state.isImageMode
                ? require('./data/slices-for-image.json')
                : require('./data/slices-for-svg.json')
            }
            onSpinningStart={() => {}}
            onSpinningEnd={this.handleSpinComplete}
            backgroundColorOptions={{
              luminosity: 'orange',
              hue: 'vibrant',
            }}
            size={300}
            source={
              this.state.isImageMode
                ? require('./assets/LuckySpin/spinAmount2.png')
                : null
            }
            minimumSpinVelocity={0.5}
            winnerIndex={this.state.winnerIndex}
            waitWinner={this.state.isEndlessSpinningOn}
            enableOuterDots={false}
            customKnob={() => {
              return (
                <View>
                  <FastImage
                    source={require('./assets/LuckySpin/mark.png')}
                    style={{
                      width: 40,
                      height: 40,
                      margin: 10,
                      marginBottom: -10,
                      transform: [{ rotate: '180deg' }],
                    }}
                    resizeMode="contain"
                  />
                </View>
              );
            }}
          />

          <FastImage
            source={require('./assets/LuckySpin/logomid.png')}
            resizeMode="contain"
            style={{
              top: 95,
              width: '10%',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              zIndex: 1,
            }}
          />
        </View>

        <TouchableOpacity
          style={{
            marginBottom: 20,
            width: '100%',
            height: 60,
          }}
          onPress={() => {
            if (this.isSpinDisabled()) {
              this.getSpinChances();
            } else {
              const newWinnerIndex = this.generateRandomWinnerIndex();
              this.setState(
                {
                  winnerIndex: newWinnerIndex,
                  hasExtraChance: false,
                },
                () => {
                  // Play the sound with an onEnd callback
                  if (this.click_sound) {
                    this.click_sound.play((success: any) => {
                      if (success) {
                        console.log('Click sound played successfully');
                      } else {
                        console.log('Click sound playback failed');
                      }
                    });
                  }

                  if (
                    this.wheelRef &&
                    this.wheelRef.current &&
                    typeof this.wheelRef.current.start === 'function'
                  ) {
                    this.wheelRef.current.start();
                  }
                },
              );
            }
          }}
        >
          <FastImage
            source={require('./assets/LuckySpin/spinButton.png')}
            style={{ width: '100%', height: 60 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </ImageBackground>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: 'rgba(0,0,0,0.0)',
    flex: 1,
  },
  container: {
    flex: 1,
    width: screenWidth,
  },
  buttons: {},
  text: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  spinCounter: {
    marginTop: -5,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 10,
  },
  spinCounterText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  extraChanceText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 5,
  },
});

export default LuckySpinGameScreen;
