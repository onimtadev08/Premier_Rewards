/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { JSX, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  Button,
  View,
  useWindowDimensions,
  AppState,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from 'react-native';
import {
  CameraPosition,
  DrawableFrame,
  Frame,
  Camera as VisionCamera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/core';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Camera,
  Face,
  FaceDetectionOptions,
  Contours,
  Landmarks,
} from 'react-native-vision-camera-face-detector';
import { Skia, TileMode, ClipOp, rotate } from '@shopify/react-native-skia';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { request } from 'react-native-permissions';
import { ColorFirst, MainFont } from '../data/data';
import { useNavigation } from '@react-navigation/native';

import ImageResizer from '@bam.tech/react-native-image-resizer';
import RoundButton from '../Components/RoundButton';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  cameraContainer: {
    height: '55%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a0a0a',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  camera: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  bottomContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 30,
  },
  instructionsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  instructionCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: MainFont,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
  },
  instructionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 15,
    fontFamily: MainFont,
  },
  statusIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  progressText: {
    fontSize: 18,
    fontWeight: '700',
    color: ColorFirst,
    marginTop: 8,
    fontFamily: MainFont,
  },
  buttonContainer: {
    flex: 2,
    paddingHorizontal: 30,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  captureButton: {
    backgroundColor: ColorFirst,
    borderRadius: 25,
    paddingVertical: 18,
    paddingHorizontal: 40,
    alignItems: 'center',
    elevation: 8,
    shadowColor: ColorFirst,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    marginBottom: 15,
  },
  applyButton: {
    backgroundColor: '#34c759',
    borderRadius: 25,
    paddingVertical: 18,
    paddingHorizontal: 40,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#34c759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    fontFamily: MainFont,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    fontFamily: MainFont,
  },
  errorContainer: {
    width: '100%',
    backgroundColor: '#ff4757',
    padding: 20,
    alignItems: 'center',
    borderRadius: 15,
    margin: 20,
  },
  errorText: {
    textAlign: 'center',
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#0a0a0a',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    fontFamily: MainFont,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: MainFont,
  },
  headerSpacer: {
    width: 80, // Balance the header
  },
  pulseCircle: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: 'rgba(52, 199, 89, 0.6)',
    borderRadius: 1000,
    backgroundColor: 'transparent',
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
  },
  checkmark: {
    backgroundColor: '#34c759',
    borderRadius: 50,
    padding: 20,
    elevation: 10,
    shadowColor: '#34c759',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
});

/**
 * Entry point component
 *
 * @return {JSX.Element} Component
 */
function EyeDetectScreen(props: any): JSX.Element {
  return (
    <SafeAreaProvider>
      <FaceDetection {...props} />
    </SafeAreaProvider>
  );
}

/**
 * Face detection component
 *
 * @return {JSX.Element} Component
 */
function FaceDetection(props: any): JSX.Element {
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const { hasPermission, requestPermission } = useCameraPermission();
  const [cameraMounted, setCameraMounted] = useState<boolean>(false);
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [cameraPaused, setCameraPaused] = useState<boolean>(false);
  const [autoMode, setAutoMode] = useState<boolean>(true);
  const [cameraFacing, setCameraFacing] = useState<CameraPosition>('front');
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  // Animation values
  const circleScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0);
  const successScale = useSharedValue(0);
  const blinkAnimation = useSharedValue(0);

  const faceDetectionOptions = React.useRef<FaceDetectionOptions>({
    performanceMode: 'fast',
    classificationMode: 'all',
    contourMode: 'all',
    landmarkMode: 'all',
  });
  const isFocused = useIsFocused();
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      setAppState(nextAppState);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Add initialization delay for Android
  useEffect(() => {
    const initTimer = setTimeout(
      () => {
        setIsInitializing(false);
        setCameraMounted(true);
      },
      Platform.OS === 'android' ? 300 : 100,
    );

    return () => clearTimeout(initTimer);
  }, []);

  const isCameraActive =
    !cameraPaused && isFocused && appState === 'active' && cameraMounted;
  const cameraDevice = useCameraDevice(cameraFacing);

  // center the camera
  const circleRadius = 200;
  const circleCenterX = width / 2;
  const circleCenterY = height / 2;
  const [isFaceInsideCircle, setIsFaceInsideCircle] = useState(false);
  const [isFaceTooClose, setIisFaceTooClose] = useState(true);
  const [isFaceTooFar, setisFaceTooFar] = useState(true);
  const [isEyeDetected, setIisEyeDetected] = useState(false);
  const [blinkCount, setBlinkCount] = useState(0);
  const [lastBlinkTime, setLastBlinkTime] = useState<number | null>(null);
  const [base64Icon, setbase64Icon] = useState('');
  const [base64IconApi, setbase64IconAPi] = useState('');

  // Animated styles
  const circleStyle = useAnimatedStyle(() => {
    const borderColor = isFaceInsideCircle ? '#34c759' : '#ff4757';
    return {
      outlineWidth: 1000,
      outlineStyle: 'solid',
      outlineColor: 'rgba(0,0,0,0.7)',
      position: 'absolute',
      width: circleRadius * 1.7,
      height: circleRadius * 1.7,
      borderRadius: circleRadius,
      borderWidth: 4,
      borderColor: borderColor,
      backgroundColor: 'transparent',
      transform: [{ scale: withSpring(circleScale.value) }],
    };
  });

  const pulseStyle = useAnimatedStyle(() => {
    return {
      width: circleRadius * 1.7 + pulseOpacity.value * 50,
      height: circleRadius * 1.7 + pulseOpacity.value * 50,
      opacity: 1 - pulseOpacity.value,
      transform: [{ scale: 1 + pulseOpacity.value * 0.3 }],
    };
  });

  const successOverlayStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: successScale.value }],
      opacity: successScale.value,
    };
  });

  React.useEffect(() => {
    if (!isFaceInsideCircle) {
      setIisEyeDetected(false);
      setBlinkCount(0);
      setIisFaceTooClose(true);
      successScale.value = withTiming(0);
    }
  }, [isFaceInsideCircle]);

  React.useEffect(() => {
    if (isFaceInsideCircle && !isFaceTooClose && !isFaceTooFar) {
      // Start pulse animation when face is properly positioned
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1000 }),
          withTiming(0, { duration: 1000 }),
        ),
        -1,
      );
    } else {
      pulseOpacity.value = withTiming(0);
    }
  }, [isFaceInsideCircle, isFaceTooClose, isFaceTooFar]);

  React.useEffect(() => {
    if (isEyeDetected) {
      successScale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
    }
  }, [isEyeDetected]);

  React.useEffect(() => {
    // Blink animation
    blinkAnimation.value = withSequence(
      withTiming(1, { duration: 150 }),
      withTiming(0, { duration: 150 }),
    );
  }, [blinkCount]);

  function handleCenterFacesDetectedAndroid(faces: Face[]): void {
    try {
      if (faces[0] === undefined) {
        setIsFaceInsideCircle(false);
        setIisFaceTooClose(true);
        setisFaceTooFar(true);
        setIisEyeDetected(false);
        setBlinkCount(0);
        setLastBlinkTime(null);
        circleScale.value = withSpring(1);
        return;
      }

      const { bounds } = faces[0];

      const faceCenterX = bounds.x + bounds.width / 2;
      const faceCenterY = bounds.y + bounds.height / 2;

      const distance = Math.sqrt(
        Math.pow(faceCenterX - circleCenterX, 2) +
          Math.pow(faceCenterY - circleCenterY, 2),
      );

      const adjustedCircleRadius =
        Platform.OS === 'android' ? circleRadius * 1.2 : circleRadius;
      const isInsideCircle = distance <= adjustedCircleRadius;

      setIsFaceInsideCircle(isInsideCircle);
      circleScale.value = withSpring(isInsideCircle ? 1.1 : 1);

      const faceTooCloseThreshold = Platform.OS === 'android' ? 250 : 225;
      const faceTooFarThreshold = Platform.OS === 'android' ? 180 : 150;

      const isTooClose =
        bounds.width > faceTooCloseThreshold &&
        bounds.height > faceTooCloseThreshold;
      const isTooFar =
        bounds.width < faceTooFarThreshold &&
        bounds.height < faceTooFarThreshold;

      setIisFaceTooClose(isTooClose);
      setisFaceTooFar(isTooFar);

      if (isInsideCircle && !isTooClose && !isTooFar) {
        const eyeClosedThreshold = 0.3;
        const eyeOpenThreshold = 0.5;

        if (
          faces[0].leftEyeOpenProbability < eyeClosedThreshold &&
          faces[0].rightEyeOpenProbability < eyeClosedThreshold
        ) {
          if (!lastBlinkTime) {
            setLastBlinkTime(Date.now());
          }
        } else if (
          faces[0].leftEyeOpenProbability > eyeOpenThreshold &&
          faces[0].rightEyeOpenProbability > eyeOpenThreshold
        ) {
          if (lastBlinkTime) {
            const timeSinceLastBlink = Date.now() - lastBlinkTime;
            if (timeSinceLastBlink > 200 && timeSinceLastBlink < 1000) {
              setBlinkCount(prev => prev + 1);
            }
            setLastBlinkTime(null);
          }
        }

        if (blinkCount >= 3) {
          setBlinkCount(3);
          setIisEyeDetected(true);
        }
      } else {
        if (!isInsideCircle) {
          setIisEyeDetected(false);
          setBlinkCount(0);
          setLastBlinkTime(null);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  function handleCenterFacesDetectedIos(faces: Face[]): void {
    try {
      if (faces[0] === undefined) {
        setIsFaceInsideCircle(false);
        setIisFaceTooClose(true);
        setisFaceTooFar(true);
        setIisEyeDetected(false);
        setBlinkCount(0);
        setLastBlinkTime(null);
        circleScale.value = withSpring(1);
        return;
      }

      const { bounds } = faces[0];

      const faceCenterX = bounds.x + bounds.width / 2;
      const faceCenterY = bounds.y + bounds.height / 2;

      const distance = Math.sqrt(
        Math.pow(faceCenterX - circleCenterX, 2) +
          Math.pow(faceCenterY - circleCenterY, 2),
      );

      const isInsideCircle = distance <= 900;

      setIsFaceInsideCircle(isInsideCircle);
      circleScale.value = withSpring(isInsideCircle ? 1.1 : 1);

      const faceTooCloseThreshold = 800;
      const faceTooFarThreshold = 500;

      const isTooClose =
        bounds.width > faceTooCloseThreshold &&
        bounds.height > faceTooCloseThreshold;
      const isTooFar =
        bounds.width < faceTooFarThreshold &&
        bounds.height < faceTooFarThreshold;

      setIisFaceTooClose(isTooClose);
      setisFaceTooFar(isTooFar);

      if (isInsideCircle && !isTooClose && !isTooFar) {
        const eyeClosedThreshold = 0.3;
        const eyeOpenThreshold = 0.5;

        if (
          faces[0].leftEyeOpenProbability < eyeClosedThreshold &&
          faces[0].rightEyeOpenProbability < eyeClosedThreshold
        ) {
          if (!lastBlinkTime) {
            setLastBlinkTime(Date.now());
          }
        } else if (
          faces[0].leftEyeOpenProbability > eyeOpenThreshold &&
          faces[0].rightEyeOpenProbability > eyeOpenThreshold
        ) {
          if (lastBlinkTime) {
            const timeSinceLastBlink = Date.now() - lastBlinkTime;
            if (timeSinceLastBlink > 200 && timeSinceLastBlink < 1000) {
              if (blinkCount >= 3) {
                setBlinkCount(3);
              } else {
                setBlinkCount(prev => prev + 1);
              }
            }
            setLastBlinkTime(null);
          }
        }

        if (blinkCount >= 3) {
          setIisEyeDetected(true);
        }
      } else {
        if (!isInsideCircle) {
          setIisEyeDetected(false);
          setBlinkCount(0);
          setLastBlinkTime(null);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  const camera = useRef<VisionCamera>(null);

  const aFaceW = useSharedValue(0);
  const aFaceH = useSharedValue(0);
  const aFaceX = useSharedValue(0);
  const aFaceY = useSharedValue(0);
  const aRot = useSharedValue(0);

  const boundingBoxStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    borderWidth: 4,
    borderLeftColor: 'rgb(0,255,0)',
    borderRightColor: 'rgb(0,255,0)',
    borderBottomColor: 'rgb(0,255,0)',
    borderTopColor: 'rgb(255,0,0)',
    width: withTiming(aFaceW.value, {
      duration: 100,
    }),
    height: withTiming(aFaceH.value, {
      duration: 100,
    }),
    left: withTiming(aFaceX.value, {
      duration: 100,
    }),
    top: withTiming(aFaceY.value, {
      duration: 100,
    }),
    transform: [
      {
        rotate: `${aRot.value}deg`,
      },
    ],
  }));

  useEffect(() => {
    if (hasPermission) {
      return;
    }
    requestPermission();
  }, [hasPermission]);

  function handleUiRotation(rotation: number) {
    aRot.value = rotation;
  }

  function handleCameraMountError(error: any) {
    console.error('camera mount error', error);
  }

  function handleSkiaActions(faces: Face[], frame: DrawableFrame): void {
    'worklet';
    if (Object.keys(faces).length <= 0) {
      return;
    }

    const { bounds, contours, landmarks } = faces[0];

    const blurRadius = 25;
    const blurFilter = Skia.ImageFilter.MakeBlur(
      blurRadius,
      blurRadius,
      TileMode.Repeat,
      null,
    );
    const blurPaint = Skia.Paint();
    blurPaint.setImageFilter(blurFilter);
    const contourPath = Skia.Path.Make();
    const necessaryContours: (keyof Contours)[] = [
      'FACE',
      'LEFT_CHEEK',
      'RIGHT_CHEEK',
    ];

    necessaryContours.map(key => {
      contours?.[key]?.map((point, index) => {
        if (index === 0) {
          contourPath.moveTo(point.x, point.y);
        } else {
          contourPath.lineTo(point.x, point.y);
        }
      });
      contourPath.close();
    });

    frame.save();
    frame.clipPath(contourPath, ClipOp.Intersect, true);
    frame.restore();

    const leftEyePath = Skia.Path.Make();
    const leftEyePaint = Skia.Paint();

    const cc = faces[0].leftEyeOpenProbability > 0.5 ? 'green' : 'red';

    leftEyePaint.setColor(Skia.Color(cc));

    const leftEyePoints = landmarks?.LEFT_EYE;
    if (leftEyePoints) {
      leftEyePath.close();
      frame.drawCircle(leftEyePoints?.x, leftEyePoints?.y, 20, leftEyePaint);
      frame.rotate(90, leftEyePoints?.x + 150, leftEyePoints?.y);
    }

    const mouthPath = Skia.Path.Make();
    const mouthPaint = Skia.Paint();
    mouthPaint.setColor(Skia.Color('red'));
    const necessaryLandmarks: (keyof Landmarks)[] = [
      'MOUTH_BOTTOM',
      'MOUTH_LEFT',
      'MOUTH_RIGHT',
    ];

    necessaryLandmarks.map((key, index) => {
      const point = landmarks?.[key];
      if (!point) {
        return;
      }

      if (index === 0) {
        mouthPath.moveTo(point.x, point.y);
      } else {
        mouthPath.lineTo(point.x, point.y);
      }
    });
    mouthPath.close();
    frame.drawPath(mouthPath, mouthPaint);

    const rectPaint = Skia.Paint();
    rectPaint.setColor(Skia.Color('blue'));
    rectPaint.setStyle(1);
    rectPaint.setStrokeWidth(5);
    frame.drawRect(bounds, rectPaint);
  }

  function handleFacesDetected(faces: Face[]): void | Promise<void> {
    if (Object.keys(faces).length <= 0) {
      aFaceW.value = 0;
      aFaceH.value = 0;
      aFaceX.value = 0;
      aFaceY.value = 0;
      return;
    }

    const { bounds } = faces[0];
    const { width, height, x, y } = bounds;
    aFaceW.value = width;
    aFaceH.value = height;
    aFaceX.value = x;
    aFaceY.value = y;

    if (camera.current) {
      // take photo, capture video, etc...
    }
  }

  const NavigateToSignUp = () => {
    if (
      props.route &&
      props.route.params &&
      typeof props.route.params.onGoBack === 'function'
    ) {
      props.route.params.onGoBack({ Img: base64Icon, ImgApi: base64IconApi });
      navigation.goBack();
    } else {
      console.warn('onGoBack is not defined in route params');
    }
  };

  const getInstructionColor = (condition: boolean) => {
    return condition ? '#34c759' : '#ff4757';
  };

  const renderStatusIcon = (condition: boolean) => {
    const backgroundColor = getInstructionColor(condition);
    const iconName = condition ? 'circle-check' : 'circle-xmark';

    return (
      <Animated.View style={[styles.statusIcon, { backgroundColor }]}>
        <FontAwesome6 name={iconName} size={16} color="white" />
      </Animated.View>
    );
  };

  if (isInitializing) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <View style={{ alignItems: 'center' }}>
          <FontAwesome6 name="camera" size={60} color={ColorFirst} />
        </View>
        <Text style={styles.loadingText}>Initializing Camera...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <FontAwesome6 name="chevron-left" size={20} color="white" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Face Verification</Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.cameraContainer}>
        {hasPermission && cameraDevice ? (
          <>
            {cameraMounted && (
              <>
                <Camera
                  photo={true}
                  ref={camera}
                  style={styles.camera}
                  isActive={isCameraActive}
                  device={cameraDevice}
                  onError={handleCameraMountError}
                  faceDetectionCallback={
                    Platform.OS === 'ios'
                      ? handleCenterFacesDetectedIos
                      : handleCenterFacesDetectedAndroid
                  }
                  onUIRotationChanged={handleUiRotation}
                  faceDetectionOptions={faceDetectionOptions.current}
                />

                {/* Pulse Animation */}
                <Animated.View style={[styles.pulseCircle, pulseStyle]} />

                {/* Detection Circle */}
                <Animated.View style={circleStyle} />

                {/* Success Overlay */}
                {isEyeDetected && (
                  <Animated.View
                    style={[styles.successOverlay, successOverlayStyle]}
                  >
                    <View style={styles.checkmark}>
                      <FontAwesome6
                        name="check"
                        size={40}
                        color="white"
                        iconStyle="solid"
                      />
                    </View>
                  </Animated.View>
                )}
              </>
            )}
          </>
        ) : (
          <View style={styles.errorContainer}>
            <FontAwesome6
              name="triangle-exclamation"
              size={40}
              color="white"
              iconStyle="solid"
            />
            <Text style={styles.errorText}>
              Camera permission required or no camera device found
            </Text>
          </View>
        )}
      </View>

      <View style={styles.bottomContainer}>
        <View style={styles.instructionsContainer}>
          <View style={styles.instructionCard}>
            <Text style={styles.title}>Face Verification</Text>

            <View style={styles.instructionRow}>
              {renderStatusIcon(isFaceInsideCircle)}
              <Text style={styles.instructionText}>
                Position your face in the circle
              </Text>
            </View>

            <View style={styles.instructionRow}>
              {renderStatusIcon(!isFaceTooClose && !isFaceTooFar)}
              <Text style={styles.instructionText}>
                Maintain proper distance
              </Text>
            </View>

            <View style={styles.instructionRow}>
              {renderStatusIcon(isEyeDetected)}
              <Text style={styles.instructionText}>
                Blink your eyes 3 times
              </Text>
            </View>

            {isFaceInsideCircle && !isFaceTooClose && !isFaceTooFar && (
              <View style={styles.progressContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {[1, 2, 3].map(num => (
                    <View
                      key={num}
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor:
                          blinkCount >= num ? ColorFirst : '#e0e0e0',
                        marginHorizontal: 4,
                      }}
                    />
                  ))}
                </View>
                <Text style={styles.progressText}>
                  {blinkCount}/3 Blinks Detected
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.buttonContainer}>
          {isFaceInsideCircle &&
            !isFaceTooClose &&
            !isFaceTooFar &&
            isEyeDetected && (
              <>
                <TouchableOpacity
                  style={styles.captureButton}
                  onPress={async () => {
                    if (camera.current) {
                      if (cameraPaused) {
                        // Reset all face detection states when trying again
                        setIsFaceInsideCircle(false);
                        setIisFaceTooClose(true);
                        setisFaceTooFar(true);
                        setIisEyeDetected(false);
                        setBlinkCount(0);
                        setLastBlinkTime(null);
                        setbase64Icon('');
                        setbase64IconAPi('');
                        successScale.value = withTiming(0);

                        // Unpause the camera
                        setCameraPaused(false);
                      } else {
                        try {
                          // Capture the photo
                          const photo = await camera.current.takePhoto({});
                          const uri = `file://${photo.path}`;

                          // Resize/compress the image to ensure it's under 2MB
                          const resizedImage =
                            await ImageResizer.createResizedImage(
                              uri,
                              800, // max width
                              800, // max height
                              'JPEG',
                              80, // quality
                            );

                          setbase64Icon(resizedImage.uri);
                          setCameraPaused(current => !current);
                        } catch (error) {
                          console.error('Error capturing photo:', error);
                        }
                      }
                    }
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <FontAwesome6
                      name={cameraPaused ? 'rotate-right' : 'camera'}
                      size={24}
                      color="white"
                      style={{ marginRight: 8 }}
                      iconStyle="solid"
                    />
                    <Text style={styles.buttonText}>
                      {cameraPaused ? 'Try Again' : 'Capture Photo'}
                    </Text>
                  </View>
                </TouchableOpacity>

                {cameraPaused && (
                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={NavigateToSignUp}
                  >
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <FontAwesome6
                        name="check"
                        size={24}
                        color="white"
                        style={{ marginRight: 8 }}
                        iconStyle="solid"
                      />
                      <Text style={styles.buttonText}>Apply Photo</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </>
            )}

          {/* Instruction text when conditions are not met */}
          {(!isFaceInsideCircle ||
            isFaceTooClose ||
            isFaceTooFar ||
            !isEyeDetected) && (
            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <Text
                style={[
                  styles.instructionText,
                  { textAlign: 'center', color: '#666' },
                ]}
              >
                {!isFaceInsideCircle
                  ? 'Please position your face within the circle'
                  : isFaceTooClose
                  ? "Please move back - you're too close"
                  : isFaceTooFar
                  ? "Please move closer - you're too far"
                  : !isEyeDetected
                  ? 'Please blink your eyes 3 times slowly'
                  : 'Ready to capture!'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

export default React.memo(EyeDetectScreen);
