/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useCallback, useRef } from 'react';
import { TouchableHighlight, View, StyleSheet } from 'react-native';
import TempWiningsComponent from './tempWiningsComponent';
import FastImage from 'react-native-fast-image';
import Sound from 'react-native-sound';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';

interface myProps {
  onPress: (Win: number, isWin: boolean) => void;
  type: string;
  isDisabled: boolean;
  winnings: boolean;
  winningAmount: number;
  isOpenAll: boolean;
  reset: boolean;
}

// Remove the AnimatedFastImage creation
// const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

const styles = StyleSheet.create({
  container: { flex: 1, margin: 10 },
  boxImage: { flex: 1 },
  winOverlay: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    zIndex: 2,
  },
  touchable: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
});

const getImageSource = (type: string, isWin: boolean) => {
  if (type === '1') {
    return isWin
      ? require('../assets/gif/card_black.gif')
      : require('../assets/card_black.png');
  }
  return isWin
    ? require('../assets/gif/card_red.gif')
    : require('../assets/card_red.png');
};

const LuckyBoxComponent: React.FC<myProps> = ({
  onPress,
  type,
  isDisabled,
  winnings,
  winningAmount,
  isOpenAll,
  reset,
}) => {
  const [isWin, setisWin] = React.useState(false);
  const [tempisWin, settempisWin] = React.useState(false);
  const [isWinMSg, setisWinMSg] = React.useState(true);

  // Animation values - Reanimated shared values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const rotate = useSharedValue(0);

  // Sound ref to avoid re-instantiating
  const clickSoundRef = useRef<Sound | null>(null);

  // Load sound only once
  useEffect(() => {
    clickSoundRef.current = new Sound('click.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
      }
    });
    return () => {
      clickSoundRef.current?.release();
    };
  }, []);

  const playWinAnimation = useCallback(() => {
    scale.value = withSequence(
      withTiming(1.1, {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      }),
    );
  }, [scale]);

  const playClickAnimation = useCallback(() => {
    scale.value = withSequence(
      withTiming(0.9, {
        duration: 150,
        easing: Easing.inOut(Easing.ease),
      }),
    );
  }, [scale]);

  const resetAnimations = useCallback(() => {
    cancelAnimation(scale);
    cancelAnimation(opacity);
    cancelAnimation(rotate);
    scale.value = 1;
    opacity.value = 1;
    rotate.value = 0;
  }, [scale, opacity, rotate]);

  useEffect(() => {
    if (isWin) {
      playWinAnimation();
      const timer = setTimeout(() => setisWin(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [isWin, playWinAnimation]);

  useEffect(() => {
    if (!tempisWin && isOpenAll) {
      setisWinMSg(false);
      if (!isWin) {
        setisWin(true);
        playWinAnimation();
      }
      const timer = setTimeout(() => settempisWin(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [isOpenAll, tempisWin, isWin, playWinAnimation]);

  useEffect(() => {
    if (reset) {
      setisWin(false);
      settempisWin(false);
      setisWinMSg(true);
      resetAnimations();
    }
  }, [reset, resetAnimations]);

  const handleClick = useCallback(() => {
    // Play sound
    clickSoundRef.current?.play(success => {
      if (!success) {
      }
    });

    playClickAnimation();

    setisWin(prev => {
      const next = !prev;
      onPress(winningAmount, winnings);
      return next;
    });

    setTimeout(() => settempisWin(true), 4000);
  }, [onPress, winningAmount, winnings, playClickAnimation]);

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedCardStyle = useAnimatedStyle(() => ({
    width: '110%',
    height: '110%',
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  const imageSource = getImageSource(type, isWin);

  return (
    <View style={styles.container}>
      {/* Use Animated.View wrapper for the box image */}
      <Animated.View style={[styles.boxImage, animatedBoxStyle]}>
        <FastImage
          source={require('../assets/pa_boxes_s.png')}
          style={{ flex: 1 }}
          resizeMode={FastImage.resizeMode.contain}
        />
      </Animated.View>

      {tempisWin ? (
        <View style={styles.winOverlay}>
          <TempWiningsComponent
            winningAmount={winningAmount}
            isWin={isWinMSg}
          />
        </View>
      ) : (
        <TouchableHighlight
          disabled={isDisabled}
          style={styles.touchable}
          onPress={handleClick}
        >
          {/* Use Animated.View wrapper for the card image */}
          <Animated.View style={animatedCardStyle}>
            <FastImage
              key={String(imageSource)}
              source={imageSource}
              style={{ width: '100%', height: '100%' }}
              resizeMode={FastImage.resizeMode.contain}
              onError={() => {}}
            />
          </Animated.View>
        </TouchableHighlight>
      )}
    </View>
  );
};

export default React.memo(LuckyBoxComponent);
