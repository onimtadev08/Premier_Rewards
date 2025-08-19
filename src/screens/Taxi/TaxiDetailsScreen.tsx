/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  TextInput,
  Linking,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  SafeAreaView,
  Text,
  TouchableOpacity,
  Alert,
  Animated,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';

// Your existing imports
import {
  ColorFirst,
  ColorFour,
  ColorSecond,
  ColorTherd,
  mainHeight,
  mainMargin,
} from '../../data/data.tsx';

import StarRating from 'react-native-star-rating-widget';
import { BookingState, cancelType, RateRideType } from '../../model/model.tsx';
import { rateDriver } from './api/TaxiBookingApi.tsx';

import Loader from '../../Components/Loader.tsx';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

import { TaxiDetailsProps } from '../../Components/Navigation.tsx';
import MessageBox from '../../Components/MessageBox.tsx';
import { Phone } from 'react-native-feather';

const { width: screenWidth } = Dimensions.get('window');
const { height: screenHeight } = Dimensions.get('window');

// Enhanced color palette
const colors = {
  primary: ColorFirst, // Modern indigo
  primaryLight: ColorFour,
  secondary: '#10B981', // Emerald
  secondaryLight: '#6EE7B7',
  accent: '#F59E0B', // Amber
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceDark: '#1E293B',
  text: '#0F172A',
  textLight: '#64748B',
  textDark: '#FFFFFF',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  border: '#E2E8F0',
  borderDark: '#334155',
};

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  Messages: any[];
  rating: number;
  comment: string;
  bookings: BookingState[];
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  scaleAnim: Animated.Value;
  cardAnimations: Animated.Value[];
}

class TaxiDetailsScreen extends Component<TaxiDetailsProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;
  bookingData: any = null;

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
      Messages: [],
      rating: 0,
      comment: '',
      bookings: this.props.route?.params?.newBooking,
      fadeAnim: new Animated.Value(0),
      slideAnim: new Animated.Value(50),
      scaleAnim: new Animated.Value(0.95),
      cardAnimations: [
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
        new Animated.Value(0),
      ],
    };
  }

  componentWillUnmount() {
    this.backHandler?.remove();
  }

  async componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;

    // Enhanced staggered animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(this.state.fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(this.state.slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(this.state.scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      // Staggered card animations
      Animated.stagger(
        150,
        this.state.cardAnimations.map(anim =>
          Animated.spring(anim, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
        ),
      ),
    ]).start();
  }

  handleBackPress = () => {
    if (
      this.state.rating === 0 &&
      this.bookingData?.RideStatus === 'Completed'
    ) {
      Alert.alert(
        'Leave Without Rating?',
        'Your feedback helps us improve our service. Are you sure you want to leave without rating?',
        [
          {
            text: 'Rate Now',
            style: 'cancel',
          },
          {
            text: 'Skip',
            onPress: () => this.navigateToHomeScreen(),
            style: 'destructive',
          },
        ],
      );
      return true;
    }
    this.navigateToHomeScreen();
    return true;
  };

  navigateToHomeScreen = async () => {
    const MID = await AsyncStorage.getItem('MID');
    await AsyncStorage.setItem('tripStatus', 'None');
    await AsyncStorage.removeItem('RideID');
    this.navigation.navigate('Home', { PlayerID: MID });
  };

  handleSubmit = async () => {
    if (this.state.rating === 0) {
      Alert.alert(
        'Rating Required',
        'Please provide a rating before submitting.',
      );
      return;
    }

    // Animate button press
    Animated.sequence([
      Animated.timing(this.state.scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(this.state.scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    this.setState({ isLoading: true });

    try {
      const MID = await AsyncStorage.getItem('MID');
      const RideID = this.state.bookings[0].RideID;
      const DriverID = this.state.bookings[0].DriverID
        ? this.state.bookings[0].DriverID
        : '501';

      if (!RideID) {
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Ride ID not found in booking data',
        });
        return;
      }

      let str = this.state.rating.toFixed(1);
      let num1: number = parseFloat(str);

      const ratingData: RateRideType = {
        MemberID: MID ? MID : '',
        RideID: RideID,
        DriverRatings: {
          DriverID: DriverID || '',
          Rate: num1,
          Comment: this.state.comment,
        },
      };

      const result = await rateDriver(ratingData);
      if (result) {
        this.setState({
          showMessage: true,
          messageType: 'success',
          messageText:
            'Thank you for your feedback! Rating submitted successfully.',
        });

        setTimeout(async () => {
          await AsyncStorage.removeItem('RideID');
          this.navigateToHomeScreen();
        }, 2500);
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      this.setState({
        showMessage: true,
        messageType: 'error',
        messageText:
          'Failed to submit rating. Please check your connection and try again.',
      });
    } finally {
      this.setState({ isLoading: false });
    }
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

  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  handleMessagePress = () => {
    this.hideMessage();
  };

  getRideStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return colors.success;
      case 'ongoing':
      case 'in-progress':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textLight;
    }
  };

  getRideStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return '✓';
      case 'ongoing':
      case 'in-progress':
        return '⏱';
      case 'cancelled':
        return '✕';
      default:
        return '•';
    }
  };

  renderStatusBadge = (status: string) => {
    const backgroundColor = this.getRideStatusColor(status);
    return (
      <View
        style={[
          styles.statusBadge,
          { backgroundColor: backgroundColor + '20' },
        ]}
      >
        <Text style={[styles.statusIcon, { color: backgroundColor }]}>
          {this.getRideStatusIcon(status)}
        </Text>
        <Text style={[styles.statusText, { color: backgroundColor }]}>
          {status}
        </Text>
      </View>
    );
  };

  render(): React.ReactNode {
    if (this.state.isLoading) {
      return <Loader isShow={this.state.isLoading} />;
    }

    if (!this.state.bookings) {
      return (
        <LinearGradient
          colors={[colors.background, colors.primaryLight + '20']}
          style={styles.container}
        >
          <StatusBar barStyle="dark-content" backgroundColor={colors.primary} />
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.errorContainer}>
              <FontAwesome6
                name="circle-info"
                iconStyle="solid"
                size={60}
                color={colors.error}
              />
              <Text style={styles.errorText}>
                Oops! We couldn't find your booking details. Please try again or
                contact support if the issue persists.
              </Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={this.navigateToHomeScreen}
              >
                <Text style={styles.primaryButtonText}>Go Back to Home</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>
      );
    }

    const booking = this.state.bookings[0];

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.primary} />

        {/* Modern Header with gradient */}
        {/* <LinearGradient
          colors={[colors.primary, colors.primaryLight]}
          style={styles.header}
        >
          <SafeAreaView>
            <View style={styles.headerContent}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={this.handleBackPress}
              >
                <Text style={styles.backButtonText}>←</Text>
              </TouchableOpacity>
              <View style={styles.headerTitleContainer}>
                <Text style={styles.headerTitle}>Trip Details</Text>
                <Text style={styles.headerSubtitle}>
                  Ride ID: {booking.RideID}
                </Text>
              </View>
              <View style={styles.headerSpacer} />
            </View>
          </SafeAreaView>
        </LinearGradient> */}

        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Route Information Card */}
          <Animated.View
            style={[
              styles.modernCard,
              {
                opacity: this.state.cardAnimations[0],
                transform: [
                  {
                    translateY: this.state.cardAnimations[0].interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                  { scale: this.state.cardAnimations[0] },
                ],
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Route Information</Text>
            </View>

            <View style={styles.routeContainer}>
              {/* Pickup Location */}
              <View style={styles.routeItem}>
                <View style={[styles.routeIcon, styles.pickupIcon]}>
                  <FontAwesome6
                    iconStyle="solid"
                    name="map-pin"
                    size={20}
                    color={colors.textDark}
                  />
                </View>
                <View style={styles.routeTextContainer}>
                  <Text style={styles.routeLabel}>PICKUP LOCATION</Text>
                  <Text style={styles.routeAddress}>
                    {booking.FromAddress || 'Pickup address not available'}
                  </Text>
                </View>
              </View>

              {/* Route Line */}
              <View style={styles.routeLine}>
                <View style={styles.routeDots}>
                  <View style={styles.routeDot} />
                  <View style={styles.routeDot} />
                  <View style={styles.routeDot} />
                </View>
              </View>

              {/* Drop Location */}
              <View style={styles.routeItem}>
                <View style={[styles.routeIcon, styles.dropIcon]}>
                  <FontAwesome6
                    name="route"
                    iconStyle="solid"
                    size={20}
                    color={colors.textDark}
                  />
                </View>
                <View style={styles.routeTextContainer}>
                  <Text style={styles.routeLabel}>DESTINATION</Text>
                  <Text style={styles.routeAddress}>
                    {booking.ToAddress || 'Destination address not available'}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Trip Information Card */}
          <Animated.View
            style={[
              styles.modernCard,
              {
                opacity: this.state.cardAnimations[1],
                transform: [
                  {
                    translateY: this.state.cardAnimations[1].interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Trip Information</Text>
              {/* {this.renderStatusBadge(booking.RideStatus)} */}
            </View>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <FontAwesome6
                  name="car"
                  iconStyle="solid"
                  size={20}
                  color={colors.primary}
                />
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Vehicle</Text>
                  <Text style={styles.detailValue}>
                    {booking.VehicleNumber || 'Not assigned'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailItem}>
                <FontAwesome6 name="user" size={20} color={colors.primary} />
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Driver</Text>
                  <Text style={styles.detailValue}>
                    {booking.DriverName || 'Not assigned'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailItem}>
                <FontAwesome6 name="clock" size={20} color={colors.primary} />
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Duration</Text>
                  <Text style={styles.detailValue}>
                    {booking.Duration || 'Calculating...'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailItem}>
                <FontAwesome6
                  iconStyle="solid"
                  name="map-pin"
                  size={20}
                  color={colors.primary}
                />
                <View style={styles.detailTextContainer}>
                  <Text style={styles.detailLabel}>Distance</Text>
                  <Text style={styles.detailValue}>
                    {booking.Distance || 'Calculating...'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Contact Actions */}
            <View style={styles.contactActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.whatsappButton]}
                onPress={() => {
                  const contact = booking.DriverContact || '94771234567';
                  Linking.openURL(
                    `whatsapp://send?text=Hello!&phone=${contact}`,
                  );
                }}
              >
                <FontAwesome6
                  name="whatsapp"
                  size={20}
                  color={colors.textDark}
                  iconStyle="brand"
                />
                <Text style={styles.actionButtonText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.phoneButton]}
                onPress={() => {
                  const contact = booking.DriverContact || '94771234567';
                  Linking.openURL(`tel:${contact}`);
                }}
              >
                <Phone width={22} height={22} color={colors.textDark} />
                <Text style={styles.actionButtonText}>Call</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Rating Section */}
          <Animated.View
            style={[
              styles.modernCard,
              {
                opacity: this.state.cardAnimations[2],
                transform: [
                  {
                    translateY: this.state.cardAnimations[2].interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Rate Your Experience</Text>
            </View>

            <View style={styles.ratingContainer}>
              <StarRating
                enableHalfStar={true}
                starSize={40}
                rating={this.state.rating}
                onChange={(rating: number): void => {
                  this.setState({ rating: rating });
                }}
                color={colors.accent}
                emptyColor={colors.border}
              />

              <TextInput
                style={styles.commentInput}
                multiline={true}
                numberOfLines={4}
                placeholder="Share your feedback to help us improve our service..."
                placeholderTextColor={colors.textLight}
                value={this.state.comment}
                onChangeText={text => this.setState({ comment: text })}
              />

              <Animated.View
                style={{ transform: [{ scale: this.state.scaleAnim }] }}
              >
                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={this.handleSubmit}
                  disabled={this.state.isLoading}
                >
                  <Text style={styles.submitButtonText}>
                    {this.state.isLoading ? 'Submitting...' : 'Submit Rating'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Animated.View>

          {/* Support Section */}
          <Animated.View
            style={[
              styles.supportCard,
              {
                opacity: this.state.cardAnimations[3],
                transform: [
                  {
                    translateY: this.state.cardAnimations[3].interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.supportTitle}>Need Assistance?</Text>
            <Text style={styles.supportNumber}>+94 77 477 1234</Text>
            <Text style={styles.supportSubtext}>24/7 Customer Support</Text>

            <View style={styles.supportActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.whatsappButton]}
                onPress={() => {
                  Linking.openURL(
                    'whatsapp://send?text=Hello!&phone=94774771234',
                  );
                }}
              >
                <FontAwesome6
                  name="whatsapp"
                  size={20}
                  color={colors.textDark}
                  iconStyle="brand"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.phoneButton]}
                onPress={() => {
                  Linking.openURL('tel:94774771234');
                }}
              >
                <Phone width={22} height={22} color={colors.textDark} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
        {this.state.isLoading && <Loader isShow={this.state.isLoading} />}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },

  // Header Styles
  header: {
    paddingTop: 10,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: colors.textDark,
    fontWeight: 'bold',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textDark,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerSpacer: {
    width: 44,
  },

  // Scroll Styles
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Modern Card Styles
  modernCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },

  // Status Badge
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusIcon: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Route Styles
  routeContainer: {
    position: 'relative',
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  routeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  pickupIcon: {
    backgroundColor: ColorFirst,
  },
  dropIcon: {
    backgroundColor: colors.error,
  },
  routeTextContainer: {
    flex: 1,
    paddingTop: 2,
  },
  routeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textLight,
    marginBottom: 4,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  routeAddress: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    fontWeight: '500',
  },
  routeLine: {
    paddingLeft: 22,
    paddingVertical: 12,
  },
  routeDots: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  routeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginVertical: 2,
  },

  // Details Grid
  detailsGrid: {
    marginBottom: 24,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textLight,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '600',
  },

  // Action Buttons
  contactActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  supportActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  whatsappButton: {
    backgroundColor: '#25D366',
  },
  phoneButton: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    color: colors.textDark,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Rating Styles
  ratingContainer: {
    alignItems: 'center',
  },
  commentInput: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    marginBottom: 24,
    width: '100%',
    minHeight: 100,
    color: colors.text,
    fontSize: 15,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: colors.border,
  },
  submitButton: {
    borderRadius: 12,
    backgroundColor: ColorFirst,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    padding: 15,
  },
  submitButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  submitButtonText: {
    color: colors.textDark,
    fontSize: 16,
    fontWeight: '700',
  },

  // Support Card
  supportCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  supportTitle: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 8,
  },
  supportNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  supportSubtext: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 16,
  },

  // Error Styles
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    color: colors.textLight,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginVertical: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: colors.textDark,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default React.memo(TaxiDetailsScreen);
