/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  Platform,
  Linking,
  Text,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';

import moment from 'moment';
import { ColorFirst, ColorFour, MainFont } from '../data/data.tsx';

import {
  CheckMyBooking,
  fetchMyBooking,
  InsertMyBooking,
} from '../api/Api.tsx';

import { InsertMyBookingType, MyBookingsTypes } from '../model/model.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import {
  MessageCircle,
  Phone,
  Calendar,
  User,
  MapPin,
  Clock,
  X,
  CheckCircle,
  AlertCircle,
} from 'react-native-feather';
import MyDatePicker from '../Components/MyDatePicker.tsx';
import ChatModal from '../model/ChatModal.tsx';
import Loader from '../Components/Loader.tsx';
import MessageBox from '../Components/MessageBox.tsx';

const { height, width } = Dimensions.get('window');

// Enhanced Color Theme
const COLORS = {
  primary: '#8b7e64',
  secondary: '#f9f7f4',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#666666',
  lightGray: '#f8f8f8',
  success: '#4CAF50',
  pending: '#FF9800',
  error: '#F44336',
  shadow: 'rgba(139, 126, 100, 0.15)',
  border: '#e8e1d6',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  Images: string[];
  openDatePicker: boolean;
  arrival: string;
  depatcher: string;
  TempPIN: Date;
  picker: number;
  MemberImg: string;
  CardTier: string;
  MemberName: string;
  ExpireData: string;
  Img_Url_1: string;
  Img_Url_2: string;
  M_Name_1: string;
  M_Language_1: string;
  M_Mobile_1: string;
  M_Name_2: string;
  M_Language_2: string;
  M_Mobile_2: string;
  ShowMyBookings: boolean;
  MyBookings: MyBookingsTypes[];
  showChatModal: boolean;
  selectedHostName: string;
  CardImg: any;
  MID: string;
  loginType: string;
  isCheckingBookings: boolean;
  isSubmittingBooking: boolean;
}

interface myProps {
  navigation: any;
  router: any;
}

class MyBookings extends Component<myProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  mapRef: any;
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
      Images: [],
      arrival: '',
      depatcher: '',
      openDatePicker: false,
      TempPIN: new Date(),
      picker: 0,
      MemberImg: '',
      CardTier: '',
      MemberName: '',
      ExpireData: '',
      Img_Url_1: '',
      Img_Url_2: '',
      M_Name_1: '',
      M_Language_1: '',
      M_Mobile_1: '',
      M_Name_2: '',
      M_Language_2: '',
      M_Mobile_2: '',
      ShowMyBookings: false,
      MyBookings: [],
      showChatModal: false,
      selectedHostName: '',
      CardImg: '',
      MID: '',
      loginType: '0',
      isCheckingBookings: false,
      isSubmittingBooking: false,
    };
  }

  componentWillUnmount() {
    if (this.backHandler) {
      this.backHandler.remove();
    }
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    this.getMyBooking();
  }

  handleBackPress = () => {
    // Close modals in order of priority
    if (this.state.ShowMyBookings) {
      this.closeMyBookingsModal();
      return true;
    }
    if (this.state.showChatModal) {
      this.closeChatModal();
      return true;
    }
    if (this.state.openDatePicker) {
      this.onDatePickerCancel();
      return true;
    }
    return false; // Allow default back behavior
  };

  handleLogin = () => {
    this.navigation.navigate('SignUp');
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

  handleBookingCheck = async () => {
    console.log('Starting booking check...');

    try {
      this.setState({
        isCheckingBookings: true,
        MyBookings: [],
        ShowMyBookings: false,
      });

      const result = await CheckMyBooking();
      console.log('Booking check result:', result);

      if (result && Array.isArray(result) && result.length > 0) {
        const processedData: MyBookingsTypes[] = result.map((element: any) => ({
          Pkg_End: element.Pkg_End,
          Pkg_Start: element.Pkg_Start,
          Pkg_Status: element.Pkg_Status,
          InsertDate: element.InsertDate,
        }));

        console.log('Processed booking data:', processedData);

        // Set data first, then show modal after a brief delay
        this.setState(
          {
            MyBookings: processedData,
            isCheckingBookings: false,
          },
          () => {
            // Ensure state is updated before showing modal
            setTimeout(() => {
              this.setState({ ShowMyBookings: true });
            }, 100);
          },
        );
      } else {
        this.setState({
          isCheckingBookings: false,
          MyBookings: [],
        });
        this.showMessageDialog('info', 'No bookings found');
      }
    } catch (error: any) {
      console.error('Error checking bookings:', error);
      this.setState({
        isCheckingBookings: false,
        MyBookings: [],
      });
      this.showMessageDialog(
        'error',
        error.message || 'Failed to fetch bookings',
      );
    }
  };

  handleMyBookings = async () => {
    try {
      // Validation
      if (!this.state.arrival || !this.state.depatcher) {
        this.showMessageDialog(
          'error',
          'Please select both arrival and departure dates',
        );
        return;
      }

      const arrivalDate = moment(this.state.arrival, 'YYYY/MM/DD');
      const departureDate = moment(this.state.depatcher, 'YYYY/MM/DD');

      if (!arrivalDate.isValid() || !departureDate.isValid()) {
        this.showMessageDialog('error', 'Please select valid dates');
        return;
      }

      if (departureDate.isSameOrBefore(arrivalDate)) {
        this.showMessageDialog(
          'error',
          'Departure date must be after arrival date',
        );
        return;
      }

      this.setState({ isSubmittingBooking: true });

      const MID = await AsyncStorage.getItem('MID');
      if (!MID) {
        this.setState({ isSubmittingBooking: false });
        this.showMessageDialog('error', 'Please login to continue');
        return;
      }

      const data: InsertMyBookingType = {
        MID: MID,
        Pkg_Start: arrivalDate.format('YYYY-MM-DD') + 'T00:00:00',
        Pkg_End: departureDate.format('YYYY-MM-DD') + 'T00:00:00',
      };

      const result = await InsertMyBooking(data);

      if (result?.success) {
        this.setState({
          isSubmittingBooking: false,
          arrival: '',
          depatcher: '',
        });
        this.showMessageDialog(
          'success',
          'Your booking has been submitted successfully!',
        );
      } else {
        this.setState({ isSubmittingBooking: false });
        this.showMessageDialog(
          'error',
          result?.message || 'Booking submission failed. Please try again.',
        );
      }
    } catch (error: any) {
      console.error('Booking submission error:', error);
      this.setState({ isSubmittingBooking: false });
      this.showMessageDialog(
        'error',
        error.message || 'An error occurred. Please try again.',
      );
    }
  };

  async getMyBooking() {
    try {
      this.setState({ isLoading: true });

      const MID = (await AsyncStorage.getItem('MID')) as string;
      const LoginType = (await AsyncStorage.getItem('Method')) as string;

      if (!MID) {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Please login to continue');
        return;
      }

      const result: any = await fetchMyBooking(MID);

      if (result?.strRturnRes) {
        const cardImg = this.getCardImageByTier(result.Current_R);
        const memberName = (await AsyncStorage.getItem('strMName')) as string;

        this.setState({
          isLoading: false,
          ExpireData: moment(result.Exp).format('DD/MM/YYYY'),
          MemberImg:
            result.MImage === '' || !result.MImage
              ? 'https://i.sstatic.net/y9DpT.jpg'
              : `data:image/png;base64,${result.MImage}`,
          MemberName: memberName || 'Member',
          CardTier: result.Current_R || 'Classic',
          Img_Url_1: result.Img_Url_1 || '',
          Img_Url_2: result.Img_Url_2 || '',
          M_Name_1: result.M_Name_1 || '',
          M_Language_1: result.M_Language_1 || '',
          M_Mobile_1: result.M_Mobile_1 || '',
          M_Name_2: result.M_Name_2 || '',
          M_Language_2: result.M_Language_2 || '',
          M_Mobile_2: result.M_Mobile_2 || '',
          CardImg: cardImg,
          MID: MID,
          loginType: LoginType || '0',
        });
      } else {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Failed to load member information');
      }
    } catch (error: any) {
      console.error('Get booking error:', error);
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Server connection error');
    }
  }

  getCardImageByTier = (tier: string) => {
    if (!tier) return require('../images/Cards/classic.png');

    const tierLower = tier.toLowerCase();
    const cardImages: { [key: string]: any } = {
      infinity: require('../images/Cards/infinity.png'),
      gold: require('../images/Cards/gold.png'),
      platinum: require('../images/Cards/plat.png'),
      diamond: require('../images/Cards/diamond.png'),
      classic: require('../images/Cards/classic.png'),
      silver: require('../images/Cards/silver.png'),
    };

    return cardImages[tierLower] || cardImages.classic;
  };

  onDatePickerCancel = () => {
    this.setState({ openDatePicker: false });
  };

  onDatePickerDone = (data: string) => {
    if (this.state.picker === 1) {
      this.setState({ openDatePicker: false, arrival: data });
    } else {
      this.setState({ openDatePicker: false, depatcher: data });
    }
  };

  onDateChange = (date: Date) => {
    this.setState({ TempPIN: date });
  };

  openArrivalDatePicker = () => {
    this.setState({ openDatePicker: true, picker: 1, TempPIN: new Date() });
  };

  openDepartureDatePicker = () => {
    this.setState({ openDatePicker: true, picker: 2, TempPIN: new Date() });
  };

  openChatModal = (hostNumber: 1 | 2) => {
    const hostName =
      hostNumber === 1 ? this.state.M_Name_1 : this.state.M_Name_2;
    if (!hostName) {
      this.showMessageDialog('info', 'Host information not available');
      return;
    }

    this.setState({
      showChatModal: true,
      selectedHostName: hostName,
    });
  };

  closeChatModal = () => {
    this.setState({
      showChatModal: false,
      selectedHostName: '',
    });
  };

  closeMyBookingsModal = () => {
    console.log('Closing MyBookings modal...');
    this.setState({ ShowMyBookings: false });
  };

  // Enhanced Booking Modal Component
  renderBookingsModal = () => {
    if (!this.state.ShowMyBookings) return null;

    const getStatusConfig = (status: boolean) => ({
      text: status ? 'CONFIRMED' : 'PENDING',
      color: status ? COLORS.success : COLORS.pending,
      backgroundColor: status ? `${COLORS.success}20` : `${COLORS.pending}20`,
      icon: status ? 'check-circle' : 'clock',
    });

    const renderBookingItem = ({
      item,
      index,
    }: {
      item: MyBookingsTypes;
      index: number;
    }) => {
      const statusConfig = getStatusConfig(item.Pkg_Status);
      const isEven = index % 2 === 0;

      return (
        <View
          style={[
            styles.bookingCard,
            { backgroundColor: isEven ? COLORS.white : COLORS.secondary },
          ]}
        >
          {/* Booking Header */}
          <View style={styles.bookingHeader}>
            <View style={styles.bookingNumber}>
              <Text style={styles.bookingNumberText}>
                #{String(index + 1).padStart(3, '0')}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusConfig.backgroundColor },
              ]}
            >
              <FontAwesome6
                name={statusConfig.icon}
                size={12}
                iconStyle="solid"
                color={statusConfig.color}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.statusText, { color: statusConfig.color }]}>
                {statusConfig.text}
              </Text>
            </View>
          </View>

          {/* Date Information */}
          <View style={styles.dateContainer}>
            <View style={styles.dateSection}>
              <FontAwesome6
                name="calendar-plus"
                size={16}
                color={COLORS.primary}
              />
              <View style={styles.dateInfo}>
                <Text style={styles.dateLabel}>Check-in</Text>
                <Text style={styles.dateValue}>
                  {moment(item.Pkg_Start).format('MMM DD, YYYY')}
                </Text>
                <Text style={styles.dayOfWeek}>
                  {moment(item.Pkg_Start).format('dddd')}
                </Text>
              </View>
            </View>

            <View style={styles.dateSeparator}>
              <FontAwesome6
                name="arrow-right"
                iconStyle="solid"
                size={14}
                color={COLORS.primary}
              />
              <Text style={styles.durationText}>
                {moment(item.Pkg_End).diff(moment(item.Pkg_Start), 'days')}{' '}
                nights
              </Text>
            </View>

            <View style={styles.dateSection}>
              <FontAwesome6
                name="calendar-minus"
                size={16}
                color={COLORS.primary}
              />
              <View style={styles.dateInfo}>
                <Text style={styles.dateLabel}>Check-out</Text>
                <Text style={styles.dateValue}>
                  {moment(item.Pkg_End).format('MMM DD, YYYY')}
                </Text>
                <Text style={styles.dayOfWeek}>
                  {moment(item.Pkg_End).format('dddd')}
                </Text>
              </View>
            </View>
          </View>

          {/* Additional Info */}
          <View style={styles.additionalInfo}>
            <Text style={styles.relativeDateText}>
              {moment(item.Pkg_Start).fromNow()}
            </Text>
          </View>
        </View>
      );
    };

    const renderModalHeader = () => (
      <View style={styles.modalHeaderContainer}>
        <View style={styles.modalHeaderTop}>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={this.closeMyBookingsModal}
          >
            <X stroke={COLORS.primary} width={24} height={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.modalTitleSection}>
          <FontAwesome6
            name="calendar-check"
            size={28}
            color={COLORS.primary}
          />
          <Text style={styles.modalTitle}>My Bookings</Text>
          <Text style={styles.modalSubtitle}>
            {this.state.MyBookings.length} booking
            {this.state.MyBookings.length !== 1 ? 's' : ''} found
          </Text>
        </View>
      </View>
    );

    const renderEmptyState = () => (
      <View style={styles.emptyState}>
        <FontAwesome6 name="calendar-xmark" size={48} color={COLORS.border} />
        <Text style={styles.emptyTitle}>No Bookings Found</Text>
        <Text style={styles.emptySubtitle}>
          You don't have any bookings yet. Start planning your next getaway!
        </Text>
      </View>
    );

    return (
      <Modal
        transparent
        visible={true}
        animationType="slide"
        onRequestClose={this.closeMyBookingsModal}
        statusBarTranslucent={true}
      >
        <StatusBar backgroundColor={COLORS.overlay} barStyle="light-content" />
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <FlatList
                ListHeaderComponent={renderModalHeader}
                data={this.state.MyBookings}
                renderItem={renderBookingItem}
                keyExtractor={(item, index) =>
                  `booking-${index}-${item.Pkg_Start}`
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                  styles.modalListContainer,
                  this.state.MyBookings.length === 0 &&
                    styles.emptyListContainer,
                ]}
                ListEmptyComponent={renderEmptyState}
                ItemSeparatorComponent={() => (
                  <View style={styles.itemSeparator} />
                )}
                bounces={false}
                overScrollMode="never"
              />
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    );
  };

  renderDatePicker = (
    type: 'arrival' | 'departure',
    date: string,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      style={styles.datePickerContainer}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.datePickerContent}>
        <View style={styles.datePickerIconContainer}>
          <Calendar stroke={COLORS.primary} width={24} height={24} />
        </View>
        <View style={styles.datePickerTextContainer}>
          <Text style={styles.datePickerLabel}>
            {type === 'arrival' ? 'Arrival' : 'Departure'}
          </Text>
          <Text style={styles.datePickerValue}>
            {date
              ? moment(date, 'YYYY/MM/DD').format('MMM DD, YYYY')
              : 'Select date'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  renderHostCard = (
    hostNumber: 1 | 2,
    imageUrl: string,
    name: string,
    language: string,
    mobile: string,
  ) => {
    if (!name && !mobile) return null;

    return (
      <View key={`host-${hostNumber}`} style={styles.hostCard}>
        <View style={styles.hostImageContainer}>
          <Image
            source={{ uri: imageUrl || 'https://i.sstatic.net/y9DpT.jpg' }}
            style={styles.hostImage}
            defaultSource={{ uri: 'https://i.sstatic.net/y9DpT.jpg' }}
          />
        </View>

        <View style={styles.hostInfo}>
          <Text style={styles.hostName}>{name || 'Host'}</Text>
          <Text style={styles.hostTitle}>Travel Consultant</Text>
          {language ? (
            <Text style={styles.hostLanguage}>{language}</Text>
          ) : null}
          {mobile ? <Text style={styles.hostMobile}>{mobile}</Text> : null}
        </View>

        <View style={styles.hostActions}>
          {mobile && (
            <>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() =>
                  Linking.openURL(`whatsapp://send?text=&phone=${mobile}`)
                }
                activeOpacity={0.7}
              >
                <FontAwesome6
                  name="whatsapp"
                  size={20}
                  color={COLORS.success}
                  iconStyle="brand"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => Linking.openURL(`tel:${mobile}`)}
                activeOpacity={0.7}
              >
                <Phone stroke={COLORS.primary} width={20} height={20} />
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => this.openChatModal(hostNumber)}
            activeOpacity={0.7}
          >
            <MessageCircle stroke={COLORS.primary} width={20} height={20} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  render(): React.ReactNode {
    const isFormValid = this.state.arrival && this.state.depatcher;

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={COLORS.lightGray} barStyle="dark-content" />

        <ScrollView
          ref={this.scrollRef}
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          overScrollMode="never"
        >
          {/* Date Selection Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MapPin stroke={COLORS.black} width={20} height={20} />
              <Text style={styles.sectionTitle}>Plan Your Stay</Text>
            </View>

            <View style={styles.datePickersRow}>
              {this.renderDatePicker(
                'arrival',
                this.state.arrival,
                this.openArrivalDatePicker,
              )}
              {this.renderDatePicker(
                'departure',
                this.state.depatcher,
                this.openDepartureDatePicker,
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                !isFormValid && styles.disabledButton,
              ]}
              onPress={this.handleMyBookings}
              activeOpacity={0.7}
              disabled={!isFormValid || this.state.isSubmittingBooking}
            >
              {this.state.isSubmittingBooking ? (
                <View style={styles.buttonLoadingContent}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.white}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.primaryButtonText}>Submitting...</Text>
                </View>
              ) : (
                <Text
                  style={[
                    styles.primaryButtonText,
                    !isFormValid && styles.disabledButtonText,
                  ]}
                >
                  Submit Booking Request
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Booking History Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Clock stroke={COLORS.black} width={20} height={20} />
              <Text style={styles.sectionTitle}>Booking History</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.secondaryButton,
                this.state.isCheckingBookings && styles.disabledButton,
              ]}
              onPress={this.handleBookingCheck}
              activeOpacity={0.7}
              disabled={this.state.isCheckingBookings}
            >
              {this.state.isCheckingBookings ? (
                <View style={styles.buttonLoadingContent}>
                  <ActivityIndicator
                    size="small"
                    color={COLORS.primary}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.secondaryButtonText}>Checking...</Text>
                </View>
              ) : (
                <Text style={styles.secondaryButtonText}>View My Bookings</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Benefits Section */}
          <View style={styles.benefitsSection}>
            <Text style={styles.benefitsTitle}>Exclusive Benefits</Text>
            <View style={styles.benefitsList}>
              {[
                '✈️ Complimentary Air Tickets',
                '🏨 Premium Hotel Accommodation',
                '🚗 Private Transportation',
                '🍽️ Gourmet Dining Experience',
                '🎯 Personalized Itinerary',
                '📞 24/7 Concierge Support',
              ].map((benefit, index) => (
                <View key={index} style={styles.benefitItem}>
                  <Text style={styles.benefitText}>{benefit}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Host Cards Section */}
          {(this.state.M_Name_1 || this.state.M_Name_2) && (
            <View style={styles.hostsSection}>
              <View style={styles.sectionHeader}>
                <User stroke={COLORS.black} width={20} height={20} />
                <Text style={styles.sectionTitle}>Your Travel Consultants</Text>
              </View>

              <View style={styles.hostsContainer}>
                {this.renderHostCard(
                  1,
                  this.state.Img_Url_1,
                  this.state.M_Name_1,
                  this.state.M_Language_1,
                  this.state.M_Mobile_1,
                )}
                {this.renderHostCard(
                  2,
                  this.state.Img_Url_2,
                  this.state.M_Name_2,
                  this.state.M_Language_2,
                  this.state.M_Mobile_2,
                )}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Enhanced Modals with proper z-index */}
        {this.renderBookingsModal()}

        {/* Date Picker Modal */}
        {this.state.openDatePicker && (
          <MyDatePicker
            date={this.state.TempPIN}
            onDateChange={this.onDateChange}
            format="YYYY/MM/DD"
            mode="date"
            onPressCancel={this.onDatePickerCancel}
            onDone={this.onDatePickerDone}
            visible={true}
          />
        )}

        {/* Chat Modal */}
        {this.state.showChatModal && (
          <ChatModal
            visible={this.state.showChatModal}
            onClose={this.closeChatModal}
            selectedHostName={this.state.selectedHostName}
          />
        )}

        {/* Message Box */}
        {this.state.showMessage && (
          <MessageBox
            visible={this.state.showMessage}
            message={this.state.messageText}
            type={this.state.messageType}
            onPress={this.handleMessagePress}
          />
        )}

        {/* Global Loader - Always on top */}
        {this.state.isLoading && <Loader isShow={this.state.isLoading} />}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  section: {
    backgroundColor: COLORS.white,
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    color: COLORS.black,
    marginLeft: 10,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  datePickersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    gap: 15,
  },
  datePickerContainer: {
    flex: 1,
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    overflow: 'hidden',
  },
  datePickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  datePickerIconContainer: {
    marginRight: 12,
  },
  datePickerTextContainer: {
    flex: 1,
  },
  datePickerLabel: {
    fontSize: 12,
    color: COLORS.primary,
    marginBottom: 4,
    fontWeight: '600',
    fontFamily: MainFont,
    textTransform: 'uppercase',
  },
  datePickerValue: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    minHeight: 50,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  disabledButtonText: {
    color: '#999',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  buttonLoadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitsSection: {
    backgroundColor: COLORS.white,
    margin: 15,
    padding: 20,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  benefitsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: MainFont,
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 20,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: COLORS.secondary,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  benefitText: {
    fontSize: 15,
    color: COLORS.black,
    fontFamily: MainFont,
    fontWeight: '500',
  },
  hostsSection: {
    margin: 15,
  },
  hostsContainer: {
    gap: 15,
  },
  hostCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hostImageContainer: {
    position: 'relative',
    marginRight: 15,
  },
  hostImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  hostInfo: {
    flex: 1,
  },
  hostName: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: MainFont,
    color: COLORS.black,
    marginBottom: 4,
  },
  hostTitle: {
    fontSize: 14,
    color: COLORS.primary,
    marginBottom: 4,
    fontWeight: '600',
  },
  hostLanguage: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 2,
  },
  hostMobile: {
    fontSize: 13,
    color: COLORS.gray,
    fontWeight: '500',
  },
  hostActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: ColorFour,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  modalContent: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: height * 0.1,
    paddingHorizontal: 16,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeaderContainer: {
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingBottom: 15,
    paddingTop: 10,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
  modalTitleSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 12,
    marginBottom: 6,
    fontFamily: MainFont,
  },
  modalSubtitle: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  modalListContainer: {
    paddingBottom: 30,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  bookingCard: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 4,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bookingNumber: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bookingNumberText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: MainFont,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dateInfo: {
    marginLeft: 10,
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: MainFont,
    textTransform: 'uppercase',
  },
  dateValue: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: '700',
    marginBottom: 2,
    fontFamily: MainFont,
  },
  dayOfWeek: {
    fontSize: 12,
    color: COLORS.primary,
    opacity: 0.8,
    fontFamily: MainFont,
  },
  dateSeparator: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  durationText: {
    fontSize: 10,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  additionalInfo: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    alignItems: 'center',
  },
  relativeDateText: {
    fontSize: 13,
    color: COLORS.primary,
    fontStyle: 'italic',
    fontFamily: MainFont,
  },
  itemSeparator: {
    height: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 20,
    marginBottom: 10,
    fontFamily: MainFont,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.primary,
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: MainFont,
  },
});

export default React.memo(MyBookings);
