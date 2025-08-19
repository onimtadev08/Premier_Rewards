/* eslint-disable react/no-unstable-nested-components */
// RocketGameScreen.js - Updated with MessageBox integration
/* eslint-disable react-native/no-inline-styles */
import * as React from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import FastImage from 'react-native-fast-image';
import Sound from 'react-native-sound';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AnimationView from '../components/AnimationView';
import RockertBetingComponent from '../components/RocketBetingComponent';
import ResentWinsComponent from '../components/ResentWinsComponent';

import { ColorFirst, mainHeight } from '../../../../data/data';

import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import TopNav from '../../../../components/TopNav';
import { RocketGameWinings } from '../../../../model/model';
import { setRocketGameWinnings } from '../../../../api/GameApi';
import MessageBox from '../../../../Components/MessageBox';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

const itemList = [20, 100, 300, 800, 3000, 10000];
const SOUND_ENABLED_KEY = '@rocket_game_sound_enabled';
const { width: screenWidth } = Dimensions.get('window');
const { height: screenHeight } = Dimensions.get('window');

export default function RockertGameScreen() {
  const [refresh, setRefresh] = React.useState(0);
  const [disable, setDisable] = React.useState<boolean>(false);
  const [value, setValue] = React.useState<string | number>('');
  const [Count, setCountUpper] = React.useState<number>(0);
  const [isPlay, setisPlay] = React.useState<boolean>(true);
  const [isBet, setIsBet] = useState<boolean>(false);
  const [count, setCount] = useState<number>(0);

  // MessageBox state - unified message handling like ChangePinScreen
  const [showMessage, setShowMessage] = useState<boolean>(false);
  const [messageType, setMessageType] = useState<
    'success' | 'error' | 'info' | 'confirmation'
  >('info');
  const [messageText, setMessageText] = useState<string>('');

  // Sound control state
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(false);
  const [soundPreferenceLoaded, setSoundPreferenceLoaded] =
    useState<boolean>(false);

  // New betting states
  const [currentBetAmount, setCurrentBetAmount] = useState<number>(0);
  const [userBalance, setUserBalance] = useState<number>(10000);
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed'>(
    'waiting',
  );
  const [canCashOut, setCanCashOut] = useState<boolean>(false);
  const [currentMultiplier, setCurrentMultiplier] = useState<number>(1.0);
  const [hasCashedOut, setHasCashedOut] = useState<boolean>(false);
  const [gameHistory, setGameHistory] = useState<
    Array<{
      id: number;
      multiplier: number;
      betAmount: number;
      winAmount: number;
      cashOutAt: number | null;
      result: 'win' | 'loss';
      timestamp: string;
    }>
  >([]);

  // Store the sound object in a ref so it persists between renders
  const backgroundSound = React.useRef<Sound | null>(null);
  const [isRecentExpanded, setIsRecentExpanded] = useState<boolean>(false);

  const navigation = useNavigation();

  // Helper methods for MessageBox - same pattern as ChangePinScreen
  const showMessageDialog = useCallback(
    (type: 'success' | 'error' | 'info' | 'confirmation', message: string) => {
      setShowMessage(true);
      setMessageType(type);
      setMessageText(message);
    },
    [],
  );

  const hideMessage = useCallback(() => {
    setShowMessage(false);
  }, []);

  const handleMessagePress = useCallback(() => {
    if (messageType === 'success') {
      // Handle success actions if needed
      hideMessage();
    } else if (messageType === 'confirmation') {
      // Handle confirmation actions if needed
      hideMessage();
    } else {
      hideMessage();
    }
  }, [messageType, hideMessage]);

  const generateNumber = React.useMemo<number>(() => {
    const min = 500;
    const max = 10000;
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    return randomNumber;
  }, []);

  // AsyncStorage functions with proper default handling
  const loadSoundPreference = useCallback(async () => {
    try {
      const savedSoundEnabled = await AsyncStorage.getItem(SOUND_ENABLED_KEY);
      if (savedSoundEnabled !== null) {
        const isEnabled = JSON.parse(savedSoundEnabled);
        setIsSoundEnabled(isEnabled);
        setisPlay(isEnabled);
      } else {
        setIsSoundEnabled(false);
        setisPlay(false);
        await AsyncStorage.setItem(SOUND_ENABLED_KEY, JSON.stringify(false));
      }
    } catch (error) {
      console.error('Error loading sound preference:', error);
      setIsSoundEnabled(false);
      setisPlay(false);
      // Show error using MessageBox instead of console.error only
      showMessageDialog('error', 'Failed to load sound preferences');
    } finally {
      setSoundPreferenceLoaded(true);
    }
  }, [showMessageDialog]);

  const saveSoundPreference = useCallback(
    async (enabled: boolean) => {
      try {
        await AsyncStorage.setItem(SOUND_ENABLED_KEY, JSON.stringify(enabled));
      } catch (error) {
        console.error('Error saving sound preference:', error);
        showMessageDialog('error', 'Failed to save sound preferences');
      }
    },
    [showMessageDialog],
  );

  // Load sound preference on component mount
  React.useEffect(() => {
    loadSoundPreference();
  }, [loadSoundPreference]);

  // Create dynamic title for TopNav
  const getDynamicTitle = useCallback(() => {
    const balanceText = `Balance: ${userBalance.toLocaleString()} coins`;
    const multiplierText =
      gameState === 'flying' ? ` | ${currentMultiplier.toFixed(2)}x` : '';
    return balanceText + multiplierText;
  }, [userBalance, gameState, currentMultiplier]);

  React.useEffect(() => {
    // Update the header title whenever balance, gameState, or currentMultiplier changes
    navigation.setOptions({
      headerTitle: () => (
        <Text
          style={{
            color: 'white',
            fontSize: 16,
            fontFamily: 'Koulen-Regular',
            textAlign: 'center',
            maxWidth: 250,
          }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {getDynamicTitle()}
        </Text>
      ),
    });
  }, [navigation, userBalance, gameState, currentMultiplier, getDynamicTitle]);

  // Function to safely release the sound
  const releaseSound = useCallback(() => {
    if (backgroundSound.current) {
      backgroundSound.current.stop();
      backgroundSound.current.release();
      backgroundSound.current = null;
    }
  }, []);

  // Sound toggle handler with proper state management
  const toggleSound = useCallback(async () => {
    const newSoundState = !isSoundEnabled;

    setIsSoundEnabled(newSoundState);
    setisPlay(newSoundState);

    if (newSoundState) {
      if (!backgroundSound.current) {
        backgroundSound.current = new Sound(
          'rocket.mp3',
          Sound.MAIN_BUNDLE,
          error => {
            if (error) {
              backgroundSound.current = null;
              showMessageDialog('error', 'Failed to load game sound');
              return;
            }

            if (backgroundSound.current && isSoundEnabled) {
              backgroundSound.current.setNumberOfLoops(-1);
              backgroundSound.current.play((success: any) => {
                if (success) {
                } else {
                  showMessageDialog('error', 'Failed to play game sound');
                }
              });
            }
          },
        );
      } else {
        backgroundSound.current.setNumberOfLoops(-1);
        backgroundSound.current.play((success: any) => {
          if (success) {
          } else {
            showMessageDialog('error', 'Failed to resume game sound');
          }
        });
      }
    } else {
      if (backgroundSound.current) {
        backgroundSound.current.pause();
      }
    }

    await saveSoundPreference(newSoundState);
  }, [isSoundEnabled, saveSoundPreference, showMessageDialog]);

  // Clean up sound when component unmounts
  React.useEffect(() => {
    return () => {
      releaseSound();
    };
  }, [releaseSound]);

  // Sound initialization - only after preference is loaded and only if enabled
  React.useEffect(() => {
    if (!soundPreferenceLoaded) {
      return;
    }

    if (isSoundEnabled && !backgroundSound.current) {
      backgroundSound.current = new Sound(
        'rocket.mp3',
        Sound.MAIN_BUNDLE,
        error => {
          if (error) {
            backgroundSound.current = null;
            showMessageDialog('error', 'Failed to initialize game sound');
            return;
          }

          if (backgroundSound.current && isSoundEnabled) {
            backgroundSound.current.setNumberOfLoops(-1);
            backgroundSound.current.play((success: any) => {
              if (success) {
              } else {
                showMessageDialog('error', 'Failed to start game sound');
              }
            });
          }
        },
      );
    } else if (!isSoundEnabled) {
    }
  }, [isSoundEnabled, soundPreferenceLoaded, showMessageDialog]);

  const handleResentWinsExpansion = useCallback((expanded: boolean) => {
    setIsRecentExpanded(expanded);
  }, []);

  // Game start handler
  const handleGameStart = useCallback(() => {
    setGameState('flying');
    setCurrentMultiplier(1.0);

    if (isBet && !hasCashedOut) {
      setCanCashOut(true);
    }
  }, [isBet, hasCashedOut]);

  // Place bet handler - Updated with MessageBox instead of Alert
  const handlePlaceBet = useCallback(
    (betAmount: number) => {
      if (betAmount <= 0) {
        showMessageDialog('error', 'Please enter a valid bet amount');
        return;
      }

      if (betAmount > userBalance) {
        showMessageDialog(
          'error',
          "You don't have enough balance for this bet",
        );
        return;
      }

      if (gameState !== 'waiting') {
        showMessageDialog(
          'error',
          'Please wait for the current round to finish',
        );
        return;
      }

      setCurrentBetAmount(betAmount);
      setUserBalance(prev => prev - betAmount);
      setIsBet(true);
      setCanCashOut(false);
      setHasCashedOut(false);
      setCurrentMultiplier(1.0);

      // Show success message for bet placement
    },
    [userBalance, gameState, showMessageDialog],
  );

  // Cash out handler - Updated with MessageBox
  const handleCashOut = useCallback(async () => {
    if (!canCashOut || gameState !== 'flying' || hasCashedOut) {
      showMessageDialog('error', 'Cannot cash out at this time');
      return;
    }

    const winAmount = currentBetAmount * currentMultiplier;

    setUserBalance(prev => prev + winAmount);

    const gameRecord = {
      id: Date.now(),
      multiplier: 0,
      betAmount: currentBetAmount,
      winAmount: winAmount,
      cashOutAt: currentMultiplier,
      result: 'win' as const,
      timestamp: new Date().toLocaleTimeString(),
    };

    setGameHistory(prev => [gameRecord, ...prev.slice(0, 9)]);
    setHasCashedOut(true);
    setCanCashOut(false);
    setIsBet(false);

    // Show cash out success message
  }, [
    canCashOut,
    gameState,
    hasCashedOut,
    currentBetAmount,
    currentMultiplier,
    showMessageDialog,
  ]);

  // FIXED: Game crash handler with MessageBox integration
  const handleGameCrash = useCallback(
    async (crashMultiplier: number) => {
      setGameState('crashed');
      setCount(crashMultiplier);

      if (hasCashedOut) {
        setGameHistory(prev => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[0] = {
              ...updated[0],
              multiplier: crashMultiplier,
            };
          }
          return updated;
        });
      } else if (isBet && !hasCashedOut) {
        const gameRecord = {
          id: Date.now(),
          multiplier: crashMultiplier,
          betAmount: currentBetAmount,
          winAmount: 0,
          cashOutAt: null,
          result: 'loss' as const,
          timestamp: new Date().toLocaleTimeString(),
        };

        const winAmount = currentBetAmount * currentMultiplier;
        const MID = await AsyncStorage.getItem('MID');

        try {
          const data: RocketGameWinings = {
            MemberID: MID ? MID : '',
            Time: new Date().toLocaleTimeString(),
            Odd: crashMultiplier,
            Bet: currentBetAmount,
            Bid: currentMultiplier,
            Winings: winAmount,
          };

          const result = await setRocketGameWinnings(data);
          if (result) {
          }
        } catch (error) {
          console.error(error);
          showMessageDialog('error', 'Failed to save game results');
        }

        setGameHistory(prev => [gameRecord, ...prev.slice(0, 9)]);

        // Show crash message for lost bet
      }

      setCanCashOut(false);
      setIsBet(false);
      setCurrentBetAmount(0);

      // FIXED: Shorter delay and immediate state reset
      setTimeout(() => {
        setRefresh(prev => prev + 1);
        setDisable(false);
        setValue('');
        setGameState('waiting');
        setCurrentMultiplier(1.0);
        setHasCashedOut(false);
      }, 1500); // Reduced from 3000ms to 1500ms
    },
    [
      hasCashedOut,
      isBet,
      currentBetAmount,
      currentMultiplier,
      showMessageDialog,
    ],
  );

  const handleMultiplierUpdate = useCallback((multiplier: number) => {
    setCurrentMultiplier(multiplier);
  }, []);

  return (
    <View
      style={{
        width: '100%',
        flex: 1,
        backgroundColor: 'black',
      }}
    >
      <View
        style={{
          // backgroundColor: ColorFirst,
          flex: 1,
          width: screenWidth,
          height: '100%',
          marginBottom: 20,
        }}
      >
        {/* Sound Toggle Button - Top Right Corner */}
        <TouchableOpacity
          onPress={toggleSound}
          style={{
            position: 'absolute',
            top: Platform.OS === 'ios' ? 25 : 35,
            right: 5,
            zIndex: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            width: 40,
            height: 40,
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.3)',
          }}
        >
          <FontAwesome6
            name={isSoundEnabled ? 'volume-high' : 'volume-xmark'}
            size={20}
            iconStyle="solid"
            color={isSoundEnabled ? '#fff' : '#ff6b6b'}
          />
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            backgroundColor: ColorFirst,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View style={{ width: '100%', height: '100%' }}>
            <View style={{ flex: 1, justifyContent: 'center' }}>
              <FastImage
                source={require('../assets/gif/WBVi.gif')}
                style={{
                  top: 0,
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
              <AnimationView
                key={refresh}
                duration={generateNumber}
                onBetStart={handleGameStart}
                onBetFinished={handleGameCrash}
                onMultiplierUpdate={handleMultiplierUpdate}
                isSoundEnabled={isSoundEnabled}
              />
            </View>

            <RockertBetingComponent
              isBet={isBet}
              isRecentExpanded={isRecentExpanded}
              onPlaceBet={handlePlaceBet}
              onCashOut={handleCashOut}
              canCashOut={canCashOut && !hasCashedOut}
              currentMultiplier={currentMultiplier}
              gameState={gameState}
              userBalance={userBalance}
              currentBetAmount={currentBetAmount}
              hasCashedOut={hasCashedOut}
              showError={false}
            />

            <ResentWinsComponent
              gameHistory={gameHistory}
              onExpandChange={handleResentWinsExpansion}
            />
          </View>
        </View>

        {/* MessageBox component - same pattern as ChangePinScreen */}
        <MessageBox
          visible={showMessage}
          message={messageText}
          type={messageType}
          onPress={handleMessagePress}
        />
      </View>
    </View>
  );
}
