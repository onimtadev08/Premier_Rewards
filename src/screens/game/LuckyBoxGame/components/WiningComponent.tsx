/* eslint-disable react-native/no-inline-styles */
import React, { useCallback, useEffect } from 'react';
import {
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Sound from 'react-native-sound';
import { ThousandSeparator } from '../../../../utilitis/utilities';
import Animated from 'react-native-reanimated';

// Memoize AnimatedFastImage outside the component
const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

// Sound instance outside component to prevent recreation
let winSound: Sound | null = null;

// Preload images at app startup for best performance
// FastImage.preload([
//   require('../assets/gif/bg_glow.gif'),
//   require('../assets/button.png'),
//   require('../assets/win_box.png'),
//   require('../assets/win_win_box_frame.png'),
//   require('../assets/gif/logo_mark_frame.gif'),
//   require('../assets/close_button.png'),
//   require('../assets/gif/congrat_text.gif'),
// ]);

interface WiningComponentProps {
  winningAmount: number;
  totalWinnings?: number; // NEW: Optional prop for total accumulated winnings
  onRetry: () => void;
}

// In your WiningComponent, you can now display both current and total winnings:
const WiningComponent: React.FC<WiningComponentProps> = ({
  winningAmount,
  totalWinnings = 0, // Default to 0 if not provided
  onRetry,
}) => {
  const handleRetry = useCallback(() => {
    onRetry();
  }, [onRetry]);

  useEffect(() => {
    if (!winSound) {
      winSound = new Sound('win.wav', Sound.MAIN_BUNDLE, error => {
        if (error) {
          return;
        }
        winSound?.play(success => {
          if (!success) {
          }
        });
      });
    } else {
      winSound.play();
    }

    return () => {
      if (winSound) {
        winSound.stop();
      }
    };
  }, [winningAmount]);

  return (
    <View style={styles.container}>
      <View style={styles.backgroundContainer}>
        <AnimatedFastImage
          source={require('../assets/gif/bg_glow.gif')}
          resizeMode="cover"
          style={styles.backgroundImage}
          onError={() => {}}
        />

        <TouchableOpacity
          style={styles.nextButtonContainer}
          onPress={handleRetry}
        >
          <ImageBackground
            style={styles.nextButtonBackground}
            source={require('../assets/button.png')}
            resizeMode="contain"
          >
            <Text style={styles.nextButtonText}>NEXT</Text>
          </ImageBackground>
        </TouchableOpacity>

        <View style={styles.winBoxContainer}>
          <ImageBackground
            resizeMode="contain"
            source={require('../assets/win_box.png')}
            style={styles.winBoxBackground}
          >
            <ImageBackground
              resizeMode="contain"
              source={require('../assets/win_win_box_frame.png')}
              style={styles.winBoxFrame}
            >
              <View style={styles.logoContainer}>
                <AnimatedFastImage
                  source={require('../assets/gif/logo_mark_frame.gif')}
                  resizeMode="contain"
                  style={styles.logoImage}
                />
                <View style={styles.closeButtonContainer}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={handleRetry}
                  >
                    <AnimatedFastImage
                      source={require('../assets/close_button.png')}
                      resizeMode="cover"
                      style={styles.closeButtonImage}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.congratContainer}>
                {/* <AnimatedFastImage
                  source={require('../assets/gif/congrat_text.gif')}
                  resizeMode="contain"
                  style={styles.congratTextImage}
                /> */}

                <View style={styles.amountContainer}>
                  <Text style={styles.wonText}>YOU WON</Text>
                  <Text style={styles.amountText}>
                    {ThousandSeparator(winningAmount.toString())}
                  </Text>
                  {/* NEW: Show total accumulated winnings */}

                  {totalWinnings > 0 && (
                    <Text style={styles.totalWinningsText}>
                      Total : {ThousandSeparator(totalWinnings.toString())}
                    </Text>
                  )}
                </View>
              </View>
            </ImageBackground>
          </ImageBackground>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 20,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  totalWinningsText: {
    color: '#ffe46b',
    fontFamily: 'Koulen-Regular',
    fontSize: 22,
    //marginTop: 30,
    textAlign: 'center',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  nextButtonContainer: {
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '50%',
    marginTop: 270,
  },
  nextButtonBackground: {
    width: '100%',
    height: '100%',
    alignContent: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    textAlign: 'center',
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    shadowColor: 'black',
  },
  winBoxContainer: {
    width: '90%',
    height: '100%',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  winBoxBackground: {
    width: '100%',
    height: '100%',
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winBoxFrame: {
    width: '100%',
    height: '100%',
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    position: 'absolute',
    width: '100%',
    height: '50%',
    justifyContent: 'center',
  },
  logoImage: {
    flex: 1,
    width: '40%',
    height: '40%',
    marginTop: -50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  closeButtonContainer: {
    flexDirection: 'row',
    position: 'absolute',
    width: '100%',
    height: '50%',
    justifyContent: 'flex-end',
    zIndex: 1,
  },
  closeButton: {
    marginTop: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
  },
  closeButtonImage: {
    zIndex: 10,
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  congratContainer: {
    width: '90%',
    height: '13%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -60,
  },
  congratTextImage: {
    width: '200%',
    height: '100%',
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  amountContainer: {
    width: '90%',
    flex: 1,
    flexDirection: 'column',
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  wonText: {
    width: '100%',
    fontSize: 40,
    textAlign: 'center',
    color: '#ffe46b',
    fontFamily: 'Koulen-Regular',
  },
  amountText: {
    marginBottom: 20,
    width: '100%',
    textAlign: 'center',
    fontSize: 40,
    fontFamily: 'Koulen-Regular',
    color: 'white',
  },
});

export default React.memo(WiningComponent);
