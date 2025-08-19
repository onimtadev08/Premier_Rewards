/* eslint-disable react-native/no-inline-styles */
/* Enhanced DraggableDriverPanel.tsx */
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  PanResponder,
  Platform,
  Linking,
  Vibration,
  ScrollView,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { ColorFirst, ColorFour, MainFont } from '../../../data/data';
import { SafeAreaView } from 'react-native-safe-area-context';

// Enhanced color palette
const COLORS = {
  primary: '#8b7e64',
  secondary: '#B8AEB0',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  accent: '#8b7e64',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  text: {
    primary: '#1F2937',
    secondary: '#6B7280',
    light: '#9CA3AF',
    inverse: '#FFFFFF',
  },
  border: '#E5E7EB',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

// Enhanced typography
const TYPOGRAPHY = {
  title: { fontSize: 20, fontWeight: '700' as const, lineHeight: 28 },
  subtitle: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  button: { fontSize: 16, fontWeight: 'bold' as const, lineHeight: 24 },
};

// Animation constants
const ANIMATION_CONFIG = {
  spring: {
    useNativeDriver: false,
    tension: 100,
    friction: 8,
  },
  timing: {
    useNativeDriver: false,
    duration: 300,
  },
};

interface DriverAcceptedPanelProps {
  tripStatus: 'Cancelled' | 'Ongoing' | 'Allocated' | 'Requested' | 'Finished';
  driverName: string;
  drivermobile: string;
  driverRate: string;
  driverimg: string;
  vehicleType: string;
  vehicleName: string;
  pickupAddress: string;
  dropAddress: string;
  distance: string;
  duration: string;
  isCancelled?: boolean;
  bookingState?:
    | 'Cancelled'
    | 'Ongoing'
    | 'Allocated'
    | 'Requested'
    | 'Finished';
  cancelReason?: string;
  onCancel: () => void;
  onFinished: () => void;
  centerMapView: () => void;
  getRideDetails: () => void;
  minHeight?: number;
  maxHeight?: number;
  isShedule?: boolean;
  SDate?: string;
  STime?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const DraggableDriverPanel: React.FC<DriverAcceptedPanelProps> = ({
  tripStatus,
  driverName,
  driverRate,
  drivermobile,
  driverimg,
  vehicleType,
  vehicleName,
  pickupAddress,
  dropAddress,
  distance,
  duration,
  isShedule,
  SDate,
  STime,
  centerMapView,
  getRideDetails,
  cancelReason,
  onCancel,
  onFinished,
  minHeight = SCREEN_HEIGHT * 0.25,
  maxHeight = Platform.OS === 'ios'
    ? SCREEN_HEIGHT * 0.75
    : SCREEN_HEIGHT * 0.7,
}) => {
  // Animation values
  const panY = useRef(new Animated.Value(0)).current;
  const shadowOpacity = useRef(new Animated.Value(0.1)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // State
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Initialize fade animation
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, []);

  // Enhanced height interpolation with smoother curves
  const currentHeight = panY.interpolate({
    inputRange: [-maxHeight + minHeight, 0],
    outputRange: [maxHeight, minHeight],
    extrapolate: 'clamp',
  });

  // Shadow animation based on expansion
  const shadowAnimation = panY.interpolate({
    inputRange: [-maxHeight + minHeight, 0],
    outputRange: [0.3, 0.1],
    extrapolate: 'clamp',
  });

  // Enhanced pan responder with improved gesture handling
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isAnimating,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5 && !isAnimating,

      onPanResponderGrant: () => {
        // Add haptic feedback
        if (Platform.OS === 'ios') {
          Vibration.vibrate(10);
        }

        // Animate shadow on touch start
        Animated.timing(shadowOpacity, {
          toValue: 0.3,
          duration: 150,
          useNativeDriver: false,
        }).start();
      },

      onPanResponderMove: (_, gestureState) => {
        const { dy } = gestureState;

        // Enhanced resistance calculation
        if (dy > 0 && panY._value >= 0) {
          // Collapsing with resistance
          const resistance = Math.min(dy * 0.3, 50);
          panY.setValue(resistance);
        } else if (dy < 0 && panY._value <= -maxHeight + minHeight) {
          // Expanding beyond limit with resistance
          const resistance = Math.max(dy * 0.3, -50);
          panY.setValue(-maxHeight + minHeight + resistance);
        } else {
          // Normal movement
          panY.setValue(dy);
        }
      },

      onPanResponderRelease: (_, gestureState) => {
        setIsAnimating(true);

        const { vy, dy } = gestureState;
        const shouldExpand = vy < -0.3 || (vy < 0.3 && dy < -minHeight * 0.3);

        // Enhanced animation with better spring physics
        if (shouldExpand) {
          Animated.parallel([
            Animated.spring(panY, {
              toValue: -maxHeight + minHeight,
              ...ANIMATION_CONFIG.spring,
            }),
            Animated.timing(shadowOpacity, {
              toValue: 0.3,
              duration: 300,
              useNativeDriver: false,
            }),
          ]).start(() => {
            setIsExpanded(true);
            setIsAnimating(false);
          });
        } else {
          Animated.parallel([
            Animated.spring(panY, {
              toValue: 0,
              ...ANIMATION_CONFIG.spring,
            }),
            Animated.timing(shadowOpacity, {
              toValue: 0.1,
              duration: 300,
              useNativeDriver: false,
            }),
          ]).start(() => {
            setIsExpanded(false);
            setIsAnimating(false);
          });
        }
      },
    }),
  ).current;

  // Enhanced toggle function with better animations
  const toggleExpanded = () => {
    if (isAnimating) return;

    setIsAnimating(true);

    // Add haptic feedback
    if (Platform.OS === 'ios') {
      Vibration.vibrate(10);
    }

    const targetValue = isExpanded ? 0 : -maxHeight + minHeight;
    const targetShadow = isExpanded ? 0.1 : 0.3;

    Animated.parallel([
      Animated.spring(panY, {
        toValue: targetValue,
        ...ANIMATION_CONFIG.spring,
      }),
      Animated.timing(shadowOpacity, {
        toValue: targetShadow,
        duration: 300,
        useNativeDriver: false,
      }),
      // Add a subtle scale animation
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 0.98,
          duration: 100,
          useNativeDriver: false,
        }),
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 100,
          useNativeDriver: false,
        }),
      ]),
    ]).start(() => {
      setIsExpanded(!isExpanded);
      setIsAnimating(false);
    });
  };

  // Status configuration with enhanced styling
  const getStatusConfig = () => {
    switch (tripStatus) {
      case 'Cancelled':
        return {
          backgroundColor: COLORS.error,
          icon: 'circle-xmark',
          text: 'Cancelled',
          textColor: COLORS.text.inverse,
        };
      case 'Ongoing':
        return {
          backgroundColor: COLORS.success,
          icon: 'circle-play',
          text: 'Ongoing',
          textColor: COLORS.text.inverse,
        };
      case 'Allocated':
        return {
          backgroundColor: COLORS.warning,
          icon: 'clock',
          text: 'Waiting',
          textColor: COLORS.text.primary,
        };
      case 'Requested':
        return {
          backgroundColor: COLORS.accent,
          icon: 'paper-plane',
          text: 'Requested',
          textColor: COLORS.text.inverse,
        };
      case 'Finished':
        return {
          backgroundColor: COLORS.success,
          icon: 'circle-check',
          text: 'Completed',
          textColor: COLORS.text.inverse,
        };
      default:
        return {
          backgroundColor: COLORS.primary,
          icon: 'circle-info',
          text: 'Unknown',
          textColor: COLORS.text.inverse,
        };
    }
  };

  const statusConfig = getStatusConfig();
  const isCancelled = tripStatus === 'Cancelled';
  const isOngoing = tripStatus === 'Ongoing';
  const isFinished = tripStatus === 'Finished';
  const isPending = tripStatus === 'Allocated' || tripStatus === 'Requested';

  return (
    <Animated.View
      style={[
        styles.bottomPanel,
        {
          height: currentHeight,
          opacity: fadeAnim,
          transform: [{ scale: scaleValue }],
          shadowOpacity: shadowAnimation,
        },
      ]}
    >
      <View style={styles.floatingActionContainer}>
        <TouchableOpacity
          style={styles.floatingActionButton}
          onPress={() => {
            centerMapView();
            getRideDetails();
          }}
          activeOpacity={0.8}
        >
          <FontAwesome6
            name="location-crosshairs"
            size={20}
            color={COLORS.text.inverse}
            iconStyle="solid"
          />
        </TouchableOpacity>
      </View>
      {/* Enhanced floating action button */}
      <SafeAreaView style={{ flex: 1, width: '100%' }}>
        <ScrollView
          style={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          pinchGestureEnabled={true}
          scrollEnabled={true}
        >
          {/* Enhanced drag handle with indicator */}
          <TouchableOpacity
            style={styles.dragHandleContainer}
            onPress={toggleExpanded}
            {...panResponder.panHandlers}
            activeOpacity={0.7}
          >
            <View style={styles.dragHandle} />
            <FontAwesome6
              name={isExpanded ? 'chevron-down' : 'chevron-up'}
              color={COLORS.text.secondary}
              size={16}
              style={styles.dragIcon}
              iconStyle="solid"
            />
          </TouchableOpacity>

          {/* Enhanced status badge */}
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusConfig.backgroundColor },
            ]}
          >
            <FontAwesome6
              name={statusConfig.icon}
              size={14}
              color={statusConfig.textColor}
              style={styles.statusIcon}
              iconStyle="solid"
            />
            <Text
              style={[styles.statusText, { color: statusConfig.textColor }]}
            >
              {statusConfig.text}
            </Text>
          </View>

          {/* Enhanced section title */}
          <Text style={styles.sectionTitle}>
            {isOngoing
              ? 'Your Driver'
              : isPending
              ? 'Finding Driver...'
              : 'Trip Details'}
          </Text>

          {/* Enhanced driver section */}
          <View style={styles.driverSection}>
            <View style={styles.driverImageContainer}>
              <FastImage
                style={styles.driverImage}
                source={{
                  uri:
                    driverimg ||
                    'https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png',
                }}
                resizeMode="cover"
              />
              {isOngoing && <View style={styles.onlineIndicator} />}
            </View>

            <View style={styles.driverInfo}>
              <View style={styles.driverHeader}>
                <Text style={styles.driverName}>
                  {isOngoing
                    ? driverName
                    : isPending
                    ? 'Searching...'
                    : 'Driver Info'}
                </Text>
                {isOngoing && driverRate && (
                  <View style={styles.ratingContainer}>
                    <FontAwesome6 name="star" size={14} color="#FFD700" />
                    <Text style={styles.ratingText}>{driverRate}</Text>
                  </View>
                )}
              </View>

              {isOngoing && drivermobile && (
                <TouchableOpacity
                  style={styles.phoneContainer}
                  onPress={() =>
                    Linking.openURL(`tel:${drivermobile.split('/', 2)[0]}`)
                  }
                  activeOpacity={0.7}
                >
                  <FontAwesome6
                    name="phone"
                    size={16}
                    color={COLORS.accent}
                    style={styles.phoneIcon}
                    iconStyle="solid"
                  />
                  <Text style={styles.phoneText}>{drivermobile}</Text>
                </TouchableOpacity>
              )}

              <View style={styles.vehicleInfo}>
                <View style={styles.infoPill}>
                  <FontAwesome6
                    name="car"
                    size={12}
                    color={COLORS.text.secondary}
                    iconStyle="solid"
                  />
                  <Text style={styles.infoPillText}>
                    {isPending || isOngoing ? vehicleType : 'Vehicle Type'}
                  </Text>
                </View>
                <View style={styles.infoPill}>
                  <FontAwesome6
                    name="hashtag"
                    size={12}
                    color={COLORS.text.secondary}
                    iconStyle="solid"
                  />
                  <Text style={styles.infoPillText}>
                    {isPending || isOngoing ? vehicleName : 'Vehicle Number'}
                  </Text>
                </View>
              </View>

              {isOngoing && (
                <TouchableOpacity
                  style={styles.endTripButton}
                  onPress={onFinished}
                  activeOpacity={0.8}
                >
                  <FontAwesome6
                    name="flag-checkered"
                    size={14}
                    color={COLORS.text.inverse}
                    iconStyle="solid"
                  />
                  <Text style={styles.endTripText}>End Trip</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Enhanced timeline */}
          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View
                style={[
                  styles.timelineDot,
                  { backgroundColor: COLORS.success },
                ]}
              />
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <FontAwesome6
                    name="circle-dot"
                    size={12}
                    color={COLORS.success}
                  />
                  <Text style={styles.timelineLabel}>Pickup Location</Text>
                </View>
                <Text style={styles.timelineAddress}>{pickupAddress}</Text>
              </View>
            </View>

            <View style={styles.timelineLine} />

            <View style={styles.timelineItem}>
              <View
                style={[styles.timelineDot, { backgroundColor: COLORS.error }]}
              />
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <FontAwesome6
                    name="location-dot"
                    size={12}
                    color={COLORS.error}
                    iconStyle="solid"
                  />
                  <Text style={styles.timelineLabel}>Drop-off Location</Text>
                </View>
                <Text style={styles.timelineAddress}>{dropAddress}</Text>
              </View>
            </View>
          </View>

          {/* Enhanced scheduled trip info */}
          {isShedule && SDate && STime && (
            <View style={styles.scheduledInfo}>
              <Text style={styles.scheduledTitle}>Scheduled Trip</Text>
              <View style={styles.scheduledDetails}>
                <View style={styles.scheduledItem}>
                  <FontAwesome6
                    name="calendar"
                    size={14}
                    color={COLORS.accent}
                  />
                  <Text style={styles.scheduledText}>
                    {SDate?.replace(/\//g, '-')}
                  </Text>
                </View>
                <View style={styles.scheduledItem}>
                  <FontAwesome6 name="clock" size={14} color={COLORS.accent} />
                  <Text style={styles.scheduledText}>{STime}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Enhanced cancellation reason */}
          {isCancelled && cancelReason && (
            <View style={styles.cancelReasonContainer}>
              <View style={styles.cancelReasonHeader}>
                <FontAwesome6
                  name="circle-exclamation"
                  size={14}
                  color={COLORS.error}
                  iconStyle="solid"
                />
                <Text style={styles.cancelReasonTitle}>
                  Cancellation Reason
                </Text>
              </View>
              <Text style={styles.cancelReasonText}>{cancelReason}</Text>
            </View>
          )}

          {/* Enhanced trip estimates */}
          {!isCancelled && (
            <View style={styles.estimatesContainer}>
              <View style={styles.estimateCard}>
                <FontAwesome6
                  name="route"
                  size={16}
                  color={COLORS.accent}
                  iconStyle="solid"
                />
                <Text style={styles.estimateLabel}>Distance</Text>
                <Text style={styles.estimateValue}>{distance}</Text>
              </View>
              <View style={styles.estimateCard}>
                <FontAwesome6 name="clock" size={16} color={COLORS.accent} />
                <Text style={styles.estimateLabel}>Duration</Text>
                <Text style={styles.estimateValue}>{duration}</Text>
              </View>
            </View>
          )}

          {/* Enhanced cancel button */}
          {!isCancelled && !isFinished && !isOngoing && (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
              }}
            >
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onCancel}
                activeOpacity={0.8}
              >
                <FontAwesome6
                  name="timeline"
                  size={16}
                  color={COLORS.text.inverse}
                  iconStyle="solid"
                />
                <Text style={styles.cancelText}>Cancel Trip</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowRadius: 16,
    elevation: 20,
    overflow: 'hidden',
  },

  floatingActionContainer: {
    position: 'absolute',
    top: 5,
    left: 20,
    zIndex: 10,
  },

  floatingActionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 80,
    marginBottom: 10,
  },

  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginBottom: 4,
  },

  dragIcon: {
    marginTop: 4,
  },

  statusBadge: {
    position: 'absolute',
    top: 16,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  statusIcon: {
    marginRight: 6,
  },

  statusText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },

  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text.primary,
    marginTop: 20,
    marginBottom: 16,
    fontFamily: MainFont,
  },

  driverSection: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  driverImageContainer: {
    position: 'relative',
    marginRight: 16,
  },

  driverImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },

  onlineIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },

  driverInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },

  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  driverName: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text.primary,
    flex: 1,
  },

  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  ratingText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text.primary,
    marginLeft: 4,
    fontWeight: '600',
  },

  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },

  phoneIcon: {
    marginRight: 8,
  },

  phoneText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.primary,
    fontWeight: '500',
  },

  vehicleInfo: {
    flexDirection: 'row',
    gap: 8,
  },

  infoPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  infoPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text.primary,
    marginLeft: 6,
    fontWeight: '500',
  },

  endTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ColorFirst,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
  },

  endTripText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text.inverse,
    marginLeft: 8,
    fontFamily: MainFont,
  },

  timeline: {
    marginBottom: 20,
  },

  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
    marginRight: 12,
  },

  timelineLine: {
    width: 2,
    height: 32,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginVertical: 4,
  },

  timelineContent: {
    flex: 1,
    paddingBottom: 4,
  },

  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },

  timelineLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.primary,
    fontWeight: '600',
    marginLeft: 6,
  },

  timelineAddress: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },

  scheduledInfo: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },

  scheduledTitle: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text.primary,
    marginBottom: 12,
  },

  scheduledDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  scheduledItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
  },

  scheduledText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.primary,
    marginLeft: 8,
    fontWeight: '500',
  },

  cancelReasonContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },

  cancelReasonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  cancelReasonTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.primary,
    fontWeight: '600',
    marginLeft: 8,
  },

  cancelReasonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },

  estimatesContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },

  estimateCard: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  estimateLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text.secondary,
    marginTop: 8,
    marginBottom: 4,
  },

  estimateValue: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text.primary,
    fontWeight: '700',
  },

  cancelButton: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.error,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: COLORS.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  cancelText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text.inverse,
    marginLeft: 8,
    fontFamily: MainFont,
  },
});

export default React.memo(DraggableDriverPanel);
