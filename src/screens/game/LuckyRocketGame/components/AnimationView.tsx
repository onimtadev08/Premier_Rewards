/* eslint-disable react-native/no-inline-styles */
// AnimationView.js - FIXED: Rocket visibility during flight
import LottieView from 'lottie-react-native';
import React, {
  memo,
  useEffect,
  useRef,
  useState,
  type FC,
  useCallback,
} from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';

import { useCount, useCountDown, useInitialState } from '../../hooks';
import { Line, Svg } from 'react-native-svg';
import Sound from 'react-native-sound';
import AnimatedLottieView from './AnimatedLottieView';

interface AnimationViewProps {
  duration: number;
  onBetStart: () => void;
  onBetFinished: (count: number) => void;
  onMultiplierUpdate?: (multiplier: number) => void;
  minCrashMultiplier?: number;
  maxCrashMultiplier?: number;
  isSoundEnabled?: boolean;
}

const AnimatedLine = Animated.createAnimatedComponent(Line);
const { width } = Dimensions.get('window');

const IOS_VERTICAL_OFFSET = -20;

const AnimationView: FC<AnimationViewProps> = props => {
  const animateX = useRef(new Animated.Value(0));
  const sky = useRef<LottieView>(null);
  const explord = useRef<LottieView>(null);
  const [destroyed, setDestroyed] = useState<boolean>(false);
  const [isLoaded, setLoaded] = useState<boolean | undefined>(undefined);
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [targetCrashMultiplier, setTargetCrashMultiplier] = useState<number>(0);
  const [gameEnded, setGameEnded] = useState<boolean>(false);
  const [showCounter, setShowCounter] = useState<boolean>(true);

  const countNumber = useCount(isLoaded ?? false);

  // Generate random crash multiplier between 0x and 20x
  const generateRandomCrashMultiplier = useCallback(() => {
    const minMultiplier = props.minCrashMultiplier || 0.1;
    const maxMultiplier = props.maxCrashMultiplier || 10.0;

    const random = Math.random();
    const exponentialRandom = Math.pow(random, 2);
    const crashMultiplier =
      minMultiplier + exponentialRandom * (maxMultiplier - minMultiplier);

    return Number(crashMultiplier.toFixed(2));
  }, [props.minCrashMultiplier, props.maxCrashMultiplier]);

  const updateMultiplier = useCallback(
    (multiplier: number) => {
      if (props.onMultiplierUpdate) {
        props.onMultiplierUpdate(multiplier);
      }
    },
    [props],
  );

  // FIXED: Reset all states for new game
  const resetGameStates = useCallback(() => {
    setGameStarted(false);
    setDestroyed(false);
    setTargetCrashMultiplier(0);
    setGameEnded(false);
    setLoaded(undefined);
    setShowCounter(true);

    // FIXED: Reset animation value properly
    animateX.current.setValue(0);

    // Reset Lottie animations
    explord.current?.reset();
    sky.current?.reset();
  }, []);

  useEffect(() => {
    if (isLoaded && countNumber > 0) {
      updateMultiplier(countNumber);
    }
  }, [countNumber, isLoaded, updateMultiplier]);

  // Check if rocket should crash based on current multiplier
  useEffect(() => {
    if (
      isLoaded &&
      gameStarted &&
      !gameEnded &&
      countNumber >= targetCrashMultiplier
    ) {
      setGameEnded(true);
      setLoaded(false);

      animateX.current.stopAnimation(() => {
        setDestroyed(true);
        // Delay explosion start slightly to ensure component is mounted
        setTimeout(() => {
          explord.current?.play(1, 18);
        }, 100);
        sky.current?.pause();
      });
    }
  }, [countNumber, targetCrashMultiplier, isLoaded, gameStarted, gameEnded]);

  useCountDown(() => {
    // This is called during countdown, not when rocket starts
  });

  useInitialState(() => {
    if (isLoaded && !gameStarted) {
      const crashMultiplier = generateRandomCrashMultiplier();
      setTargetCrashMultiplier(crashMultiplier);
      setGameEnded(false);
      setShowCounter(false);

      props.onBetStart();
      setGameStarted(true);

      sky.current?.play();

      const animationDuration = 10000;

      Animated.timing(animateX.current, {
        toValue: 200,
        duration: animationDuration,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoaded, gameStarted, generateRandomCrashMultiplier, props]);

  useEffect(() => {
    if (destroyed) {
      const finalMultiplier = Number(countNumber.toFixed(2));

      if (props.isSoundEnabled) {
        const explotion = new Sound(
          'explosion.mp3',
          Sound.MAIN_BUNDLE,
          error => {
            if (error) {
              return;
            }

            explotion.play((success: any) => {
              if (success) {
              } else {
              }
              explotion.release();
            });
          },
        );
      }

      props.onBetFinished(finalMultiplier);

      setTimeout(() => {
        resetGameStates();
      }, 2000);
    }
  }, [destroyed, countNumber, props, targetCrashMultiplier, resetGameStates]);

  useEffect(() => {
    resetGameStates();

    const animateXValue = animateX.current;

    return () => {
      animateXValue.stopAnimation();
      resetGameStates();
    };
  }, [resetGameStates]);

  // Rocket Line Interpolate
  const interpolateAnimateX = animateX.current.interpolate({
    inputRange: [0, 200],
    outputRange: [-100, width - 100],
  });

  const interpolateAnimateY = animateX.current.interpolate({
    inputRange: [0, 200],
    outputRange: [
      180 + (Platform.OS === 'ios' ? IOS_VERTICAL_OFFSET : 0),
      -23 + (Platform.OS === 'ios' ? IOS_VERTICAL_OFFSET : 0),
    ],
  });

  const interpolateAnimateLineX = animateX.current.interpolate({
    inputRange: [0, 200],
    outputRange: [0.710807, width + 100],
  });

  const interpolateAnimateLineY = animateX.current.interpolate({
    inputRange: [0, 200],
    outputRange: [
      217 + (Platform.OS === 'ios' ? IOS_VERTICAL_OFFSET : 0),
      (width > 500 ? 10 : -27) +
        (Platform.OS === 'ios' ? IOS_VERTICAL_OFFSET : 0),
    ],
  });

  const interpolateAnimateLineLength = animateX.current.interpolate({
    inputRange: [0, 200],
    outputRange: [width + 20, 0],
  });

  return (
    <View style={{ top: -40, zIndex: 2000, elevation: 2000 }}>
      {/* Rocket Trail Line */}
      <Svg
        height={220}
        style={{
          position: 'absolute',
          width: width,
          zIndex: 1500,
          elevation: 1500,
        }}
      >
        <AnimatedLine
          x1="0.710807"
          y1={217 + (Platform.OS === 'ios' ? IOS_VERTICAL_OFFSET : 0)}
          x2={interpolateAnimateLineX}
          y2={interpolateAnimateLineY}
          stroke={'orange'}
          strokeWidth={4}
          strokeLinecap={'round'}
          strokeDasharray={width}
          strokeDashoffset={interpolateAnimateLineLength}
        />
      </Svg>

      {/* Multiplier Display */}
      <View
        style={{
          position: 'absolute',
          width: '100%',
          height: '200%',
          zIndex: 1800,
          elevation: 1800,
        }}
      >
        <Text
          style={{
            margin: 10,
            color: '#ffff',
            position: 'absolute',
            fontWeight: 'bold',
            fontSize: 30,
            bottom: 0,
            right: 0,
          }}
        >
          {countNumber.toFixed(2)}x
        </Text>
      </View>

      {/* Counter - Show immediately when isLoaded is undefined */}
      {isLoaded === undefined && showCounter ? (
        <View
          style={{
            position: 'absolute',
            top: 58,
            left: width / 2 - 50,
            zIndex: 2100,
            elevation: 2100,
          }}
        >
          <AnimatedLottieView
            autoPlay
            loop={false}
            source={require('../assets/counter.json')}
            style={[styles.counter]}
            onAnimationFinish={() => {
              setLoaded(true);
              setShowCounter(false);
            }}
          />
        </View>
      ) : null}

      {/* FIXED: Rocket - Always visible with highest z-index */}
      {!showCounter && !destroyed && (
        <Animated.View
          style={{
            position: 'absolute',
            zIndex: 2000,
            elevation: 2000,
            transform: [
              { translateX: interpolateAnimateX },
              { translateY: interpolateAnimateY },
            ],
          }}
        >
          {/* Debug border to see if container is visible */}
          <View
            style={{
              position: 'absolute',
              width: 110,
              height: 110,
            }}
          />
          <AnimatedLottieView
            autoPlay
            loop={true}
            source={require('../assets/rocket.json')}
            style={[
              styles.rocket,
              {
                opacity: 1,
              },
            ]}
          />
        </Animated.View>
      )}

      {/* Explosion Animation - Only show when destroyed */}
      {destroyed && (
        <Animated.View
          style={{
            position: 'absolute',
            zIndex: 2200,
            elevation: 2200,
            transform: [
              { translateX: interpolateAnimateX },
              { translateY: interpolateAnimateY },
            ],
          }}
        >
          {/* Debug border for explosion */}
          <View
            style={{
              position: 'absolute',
              width: 110,
              height: 110,
            }}
          />
          <AnimatedLottieView
            ref={explord}
            loop={false}
            autoPlay={true}
            source={require('../assets/explord.json')}
            style={[
              styles.rocket,
              {
                opacity: 1,
              },
            ]}
          />
        </Animated.View>
      )}
    </View>
  );
};

export default memo(AnimationView);

const styles = StyleSheet.create({
  counter: {
    width: 100,
    height: 100,
  },
  sky: {
    width: width,
    height: 220,
    position: 'absolute',
  },
  rocket: {
    width: 110,
    height: 110,
  },
  measureLine: {
    position: 'absolute',
    width,
    height: 30,
    borderTopColor: '#ffff',
    borderTopWidth: 1,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  measureDots: {
    width: 5,
    height: 5,
    backgroundColor: '#ffff',
    marginTop: 10,
    borderRadius: 5,
  },
});
