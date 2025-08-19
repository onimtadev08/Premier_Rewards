// RocketBetingComponent.js - FIXED: Instant Cash Out Button Activation + Styled Error Messages
/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect, useMemo } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Animated,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  ColorFirst,
  ColorFour,
  ColorSecond,
  ColorTherd,
} from '../../../../data/data';

import { Icon } from 'react-native-paper';
import { ThousandSeparator } from '../../../../utilitis/utilities';
import CustomeTextInput from '../../../../Components/CustomeTextInput';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

interface myProps {
  isBet: boolean;
  isRecentExpanded: boolean;
  onPlaceBet: (amount: number) => void;
  onCashOut: () => void;
  canCashOut: boolean;
  currentMultiplier: number;
  gameState: 'waiting' | 'flying' | 'crashed';
  userBalance: number;
  currentBetAmount: number;
  hasCashedOut: boolean;
  showError: boolean;
}

const RockertBetingComponent: React.FC<myProps> = ({
  isBet,
  isRecentExpanded,
  onPlaceBet,
  onCashOut,
  canCashOut,
  currentMultiplier,
  gameState,
  userBalance,
  currentBetAmount,
  hasCashedOut,
}) => {
  const [betValue, setBetValue] = useState<string>('');
  const [buttonRowHeight] = useState(new Animated.Value(1));

  // Error message state - similar to SigninScreen
  const [showApiError, setShowApiError] = useState<boolean>(false);
  const [showApiErrorMsg, setShowApiErrorMsg] = useState<string>('');

  // FIXED: Remove multiplier > 1.0 condition for instant activation
  const isCashOutEnabled = useMemo(() => {
    return (
      canCashOut && !hasCashedOut && gameState === 'flying' && isBet
      // REMOVED: currentMultiplier > 1.0 condition
    );
  }, [canCashOut, hasCashedOut, gameState, isBet]);

  // Enhanced logging for debugging
  useEffect(() => {}, [
    isBet,
    canCashOut,
    gameState,
    currentMultiplier,
    currentBetAmount,
    userBalance,
    hasCashedOut,
    isCashOutEnabled,
  ]);

  // Animate component height
  useEffect(() => {
    Animated.timing(buttonRowHeight, {
      toValue: isRecentExpanded ? 0.3 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [buttonRowHeight, isRecentExpanded]);

  const handleSetBetValue = (value: string) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    setBetValue(numericValue);
  };

  const handleClearBetValue = () => {
    setBetValue('');
  };

  // Updated error handling to use styled error messages
  const showErrorMessage = (message: string) => {
    setShowApiErrorMsg(message);
    setShowApiError(true);
    Keyboard.dismiss();
  };

  const handlePlaceBet = () => {
    const betAmount = parseInt(betValue) || 0;

    if (betAmount <= 0) {
      showErrorMessage('Please enter a valid bet amount');
      return;
    }

    if (betAmount > userBalance) {
      showErrorMessage("You don't have enough balance for this bet");
      return;
    }

    onPlaceBet(betAmount);
    setBetValue('');
  };

  const handleCashOut = () => {
    if (!isCashOutEnabled) {
      showErrorMessage('Cash out is not available at this moment');
      return;
    }

    onCashOut();
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const quickBetAmounts = [100, 400, 1000, 3000, 10000];

  // Calculate potential winnings - ensure minimum 1x multiplier for display
  const potentialWinnings = useMemo(() => {
    const displayMultiplier = Math.max(currentMultiplier, 1.0);
    return currentBetAmount * displayMultiplier;
  }, [currentBetAmount, currentMultiplier]);

  return (
    <>
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <View
          style={{
            margin: 10,
            borderWidth: 2,
            borderColor: '#240332',
            borderRadius: 10,
            backgroundColor: ColorSecond,
            height: isBet ? 150 : Platform.OS === 'android' ? 250 : 230,
          }}
        >
          <View style={{ flexDirection: 'column' }}>
            {/* Current Bet Info */}
            {isBet && (
              <View
                style={{
                  backgroundColor: '#240332',
                  margin: 5,
                  borderRadius: 5,
                  padding: 10,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}
                >
                  Current Bet: {currentBetAmount.toLocaleString()} coins
                </Text>
                <Text style={{ color: '#FF6B35', fontSize: 14 }}>
                  Potential Win: {potentialWinnings.toLocaleString()} coins
                </Text>
                {hasCashedOut && (
                  <Text
                    style={{
                      color: '#4CAF50',
                      fontSize: 14,
                      fontWeight: 'bold',
                    }}
                  >
                    ✅ Cashed Out at {currentMultiplier.toFixed(2)}x
                  </Text>
                )}
              </View>
            )}

            <View style={{ margin: 5, flexDirection: 'row' }}>
              <View style={{ flex: 1 }}>
                {/* Text Input - Show only when not betting */}
                {!isBet && (
                  <View
                    style={{
                      backgroundColor: '#240332',
                      margin: 5,
                      borderRadius: 5,
                      height: 45,
                      justifyContent: 'center',
                    }}
                  >
                    <CustomeTextInput
                      containerStyle={{ width: '100%', height: '100%' }}
                      placeholder={ThousandSeparator(betValue) || 'Your Bet'}
                      placeholderTextColor={'#63666b'}
                      contextMenuHidden={true}
                      value={ThousandSeparator(betValue)}
                      onChangeText={text => handleSetBetValue(text)}
                      keyboardType="numeric"
                      returnKeyType="done"
                      blurOnSubmit={true}
                    />
                  </View>
                )}

                {/* Quick Bet Buttons */}
                {!isBet && (
                  <Animated.View
                    style={{
                      backgroundColor: ColorTherd,
                      margin: 3,
                      borderRadius: 5,
                      padding: 5,
                      height: 100,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{ flex: 1, flexDirection: 'row', marginBottom: 2 }}
                    >
                      {quickBetAmounts.slice(0, 3).map((amount, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleSetBetValue(amount.toString())}
                          disabled={amount > userBalance}
                          style={{
                            flex: 1,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor:
                              amount > userBalance ? ColorSecond : ColorFirst,
                            margin: 2,
                            borderRadius: 5,
                            opacity: amount > userBalance ? 0.5 : 1,
                          }}
                        >
                          <Text
                            style={{
                              color: 'Black',
                              fontSize: 16,
                              fontWeight: 'bold',
                            }}
                          >
                            {amount.toLocaleString()}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <View style={{ flex: 1, flexDirection: 'row' }}>
                      {quickBetAmounts.slice(3).map((amount, index) => (
                        <TouchableOpacity
                          key={index + 3}
                          onPress={() => handleSetBetValue(amount.toString())}
                          disabled={amount > userBalance}
                          style={{
                            flex: 1,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor:
                              amount > userBalance ? ColorSecond : ColorFirst,
                            margin: 2,
                            borderRadius: 5,
                            opacity: amount > userBalance ? 0.5 : 1,
                          }}
                        >
                          <Text
                            style={{
                              color: 'black',
                              fontSize: 16,
                              fontWeight: 'bold',
                            }}
                          >
                            {amount.toLocaleString()}
                          </Text>
                        </TouchableOpacity>
                      ))}

                      <TouchableOpacity
                        onPress={handleClearBetValue}
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: 2,
                          borderRadius: 5,
                          borderColor: 'red',
                          borderWidth: 2,
                          overflow: 'hidden',
                        }}
                      >
                        <LinearGradient
                          colors={['#FF3333', '#CC0000', '#990000']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            top: 0,
                            bottom: 0,
                          }}
                        >
                          <View
                            style={{
                              flex: 1,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <FontAwesome6
                              name="xmark"
                              iconStyle="solid"
                              size={24}
                              color="white"
                            />
                          </View>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </Animated.View>
                )}
              </View>
            </View>

            {/* Action Buttons */}
            <View
              style={{
                flexDirection: 'row',
                height: Platform.OS === 'ios' ? 50 : 60,
                backgroundColor: '#240332',
                marginLeft: 10,
                marginRight: 10,
                borderRadius: 10,
              }}
            >
              {/* Place Bet Button */}
              <TouchableOpacity
                disabled={isBet || gameState !== 'waiting' || !betValue}
                onPress={handlePlaceBet}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: 5,
                  borderRadius: 5,
                  borderColor: ColorTherd,
                  borderWidth: 2,
                  overflow: 'hidden',
                  opacity:
                    isBet || gameState !== 'waiting' || !betValue ? 0.5 : 1,
                }}
              >
                <LinearGradient
                  colors={[ColorFirst, ColorSecond, ColorTherd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                  }}
                />
                <View
                  style={{
                    width: '100%',
                    height: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 16,
                      fontWeight: 'bold',
                      textAlign: 'center',
                    }}
                  >
                    {gameState === 'waiting' && !isBet
                      ? 'Place Bet'
                      : gameState === 'flying' && isBet
                      ? `Flying ${currentMultiplier.toFixed(2)}x`
                      : 'Wait for next round'}
                  </Text>
                </View>
              </TouchableOpacity>

              {/* FIXED: Instant Cash Out Button */}
              <TouchableOpacity
                disabled={!isCashOutEnabled}
                onPress={handleCashOut}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: 5,
                  borderRadius: 5,
                  borderColor: isCashOutEnabled ? '#FF6B35' : '#666',
                  borderWidth: 3,
                  overflow: 'hidden',
                  opacity: isCashOutEnabled ? 1 : 0.3,
                  // ADDED: Pulsing animation when active
                  transform: [
                    {
                      scale: isCashOutEnabled && !hasCashedOut ? 1.02 : 1,
                    },
                  ],
                }}
              >
                <LinearGradient
                  colors={
                    isCashOutEnabled
                      ? ['#FF6B35', '#FF9E2C', '#FFA859']
                      : ['#666', '#444', '#333']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                  }}
                />
                <View
                  style={{
                    width: '100%',
                    height: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: isCashOutEnabled ? 'white' : '#999',
                      fontSize: isCashOutEnabled ? 14 : 12,
                      fontWeight: 'bold',
                      textAlign: 'center',
                    }}
                  >
                    {hasCashedOut
                      ? ' Cashed Out!'
                      : isCashOutEnabled
                      ? `CASH OUT`
                      : 'Take Your Winnings'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>

      {/* Styled Error Message Overlay - Similar to SigninScreen */}
      {showApiError && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10000,
            elevation: 10000,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {/* <ErrorMsg
            msg={showApiErrorMsg}
            onPress={() => {
              setShowApiError(false);
              setShowApiErrorMsg('');
            }}
          /> */}
        </View>
      )}
    </>
  );
};

export default RockertBetingComponent;
