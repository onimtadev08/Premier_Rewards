/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';

import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  MainFont,
} from '../data/data.tsx';

import FastImage from 'react-native-fast-image';

import {
  GetEmailValidateData,
  sendEmailOtp,
  ValidateEmailOTP,
} from '../api/Api.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RoundButton from '../Components/RoundButton.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import OtpMsg from '../Components/OtpComponent.tsx';
import Loader from '../Components/Loader.tsx';
import { AccountSettingsProps } from '../Components/Navigation.tsx';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Enhanced color palette
const COLORS = {
  WHITE: '#FFFFFF',
  BLACK: '#000000',
  PRIMARY: '#8b7e64',
  LIGHT_BACKGROUND: '#dedfd1',
  GRAY_TEXT: '#666666',
  SUCCESS: '#4CAF50',
  ERROR: '#FF5722',
  SHADOW: 'rgba(0, 0, 0, 0.1)',
};

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  Images: string[];
  memberData: memberData;
  showOtpMsg: boolean;
  isFinishValidate: boolean;
}

interface myProps {
  navigation: any;
  router: any;
}

interface memberData {
  memberId: string;
  memberName: string;
  phoneNumber: string;
  email: string;
  profileImage: string;
  isMobileVerified: boolean;
  isEmailVerified: boolean;
}

class AccountSettingsScreen extends Component<AccountSettingsProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;
  unsubscribe: any;

  constructor(props: any) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();
    this.state = {
      currentIndex: 0,
      isLoading: true,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      Images: [],
      memberData: {
        memberId: '',
        memberName: 'Member Name',
        phoneNumber: 'Mobile Number',
        email: 'E mail',
        profileImage:
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5YWJrLYtPPg3CkBPee6m68omPJHHNvi0Kvw&s',
        isMobileVerified: false,
        isEmailVerified: false,
      },
      showOtpMsg: false,
      isFinishValidate: false,
    };
  }

  componentWillUnmount() {
    this.backHandler.remove();
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    if (!this.unsubscribe) {
      this.unsubscribe = this.props.navigation.addListener('focus', () => {
        this.loadMemberData();
      });
    }
  }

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

  loadMemberData = async () => {
    try {
      this.setState({ isLoading: true });
      const MID = await AsyncStorage.getItem('MID');
      const result = await GetEmailValidateData();
      if (result.success) {
        if (result.members) {
          const data: memberData = {
            memberId: MID || 'Member ID',
            memberName: result.members[0].FullName || 'Member Name',
            phoneNumber: `+94 | ${result.members[0].TP}` || '+94 | 771234567',
            email: result.members[0].Email || '',
            profileImage: `data:image/png;base64,${result.members[0].MemImage}`,
            isMobileVerified: true,
            isEmailVerified:
              result.members[0].EmailVerified === 'true' ? true : false,
          };
          this.setState({ memberData: data, isLoading: false });
        }
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Failed to load member data');
    }
  };

  handleBackPress = () => {
    return true;
  };

  renderPhoneNumber = (phoneNumber: string) => {
    const parts = phoneNumber.split(' | ');
    return (
      <Text style={styles.contactValue}>
        <Text style={styles.countryCodeBold}>{parts[0]}</Text>
        <Text style={styles.phoneNumber}> | {parts[1]}</Text>
      </Text>
    );
  };

  sendEmailOtp = async () => {
    try {
      this.setState({ showMessage: false, isLoading: true });
      const result = await sendEmailOtp(
        this.state.memberData.email,
        this.state.memberData.memberName,
      );
      if (result.success) {
        this.setState({ isLoading: false });
        this.showMessageDialog('success', result.message);
      }
    } catch (error) {
      console.error('Error sending email OTP:', error);
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Failed to send OTP');
    }
  };

  async VaidateOTP(otp: string) {
    try {
      this.setState({ isLoading: true });
      const result = await ValidateEmailOTP(otp);
      if (result) {
        this.setState({
          isLoading: false,
          showOtpMsg: false,
          isFinishValidate: true,
        });
        this.showMessageDialog('success', 'Email verified successfully!');
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Failed to validate OTP');
    }
  }

  handleMessagePress = () => {
    if (this.state.messageType === 'success' && this.state.isFinishValidate) {
      this.loadMemberData();
      this.hideMessage();
    } else if (this.state.messageType === 'success') {
      this.setState({ showOtpMsg: true });
      this.hideMessage();
    } else {
      this.hideMessage();
    }
  };

  handleSendOtpConfirmation = () => {
    this.hideMessage();
    this.sendEmailOtp();
  };

  handleConfirmationCancel = () => {
    this.hideMessage();
  };

  renderVerificationBadge = (isVerified: boolean) => {
    return (
      <View
        style={[
          styles.verificationBadge,
          { backgroundColor: isVerified ? COLORS.SUCCESS : COLORS.ERROR },
        ]}
      >
        <FontAwesome6
          name={isVerified ? 'check' : 'exclamation'}
          size={10}
          iconStyle="solid"
          color={COLORS.WHITE}
          style={styles.badgeIcon}
        />
        <Text style={styles.verificationBadgeText}>
          {isVerified ? 'Verified' : 'Unverified'}
        </Text>
      </View>
    );
  };

  render(): React.ReactNode {
    const { memberData } = this.state;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.WHITE} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Account Settings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your profile and verification
          </Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Profile Section */}
          <View style={styles.profileSection}>
            <View style={styles.profileImageContainer}>
              <View style={styles.imageWrapper}>
                {memberData.profileImage ? (
                  <Image
                    source={{ uri: memberData.profileImage }}
                    style={styles.profileImage}
                  />
                ) : (
                  <View style={styles.profileImagePlaceholder}>
                    <Text style={styles.profileImagePlaceholderText}>
                      {memberData.memberName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.editImageButton}>
                <FontAwesome6
                  iconStyle="solid"
                  name="pen"
                  size={14}
                  color={COLORS.WHITE}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.memberInfo}>
              <Text style={styles.memberId}>{memberData.memberId}</Text>
              <Text style={styles.memberName}>{memberData.memberName}</Text>
              <TouchableOpacity style={styles.editProfileButton}>
                <Text style={styles.editProfileButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Contact Information */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Contact Information</Text>

            {/* Phone Number */}
            <View style={styles.contactCard}>
              <View style={styles.contactHeader}>
                <Text style={styles.contactLabel}>Phone Number</Text>
                {this.renderVerificationBadge(memberData.isMobileVerified)}
              </View>
              <View style={styles.contactContent}>
                <FontAwesome6
                  iconStyle="solid"
                  name="mobile-screen"
                  size={18}
                  color={COLORS.PRIMARY}
                  style={styles.contactIcon}
                />
                {this.renderPhoneNumber(memberData.phoneNumber)}
              </View>
            </View>

            {/* Email */}
            <TouchableOpacity
              style={[
                styles.contactCard,
                !memberData.isEmailVerified && styles.unverifiedCard,
              ]}
              disabled={memberData.isEmailVerified}
              onPress={() => {
                this.showMessageDialog(
                  'confirmation',
                  'Do you want to send an OTP to your email for verification?',
                );
              }}
            >
              <View style={styles.contactHeader}>
                <Text style={styles.contactLabel}>Email Address</Text>
                {this.renderVerificationBadge(memberData.isEmailVerified)}
              </View>
              <View style={styles.contactContent}>
                <FontAwesome6
                  name="envelope"
                  size={18}
                  color={COLORS.PRIMARY}
                  style={styles.contactIcon}
                />
                <Text style={styles.contactValue}>{memberData.email}</Text>
                {!memberData.isEmailVerified && (
                  <Text style={styles.tapToVerifyText}>Tap to verify</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Actions Section */}
          <View style={styles.actionsSection}>
            <Text style={styles.sectionTitle}>Account Actions</Text>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                this.navigation.navigate('ChangeEmailScreen');
              }}
            >
              <View style={styles.actionButtonContent}>
                <FontAwesome6
                  name="envelope"
                  size={20}
                  color={COLORS.PRIMARY}
                  style={styles.actionButtonIcon}
                />
                <View style={styles.actionButtonTextContainer}>
                  <Text style={styles.actionButtonTitle}>Change Email</Text>
                  <Text style={styles.actionButtonSubtitle}>
                    Update your email address
                  </Text>
                </View>
                <FontAwesome6
                  iconStyle="solid"
                  name="chevron-right"
                  size={16}
                  color={COLORS.PRIMARY}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                this.navigation.navigate('ChangePinScreen');
              }}
            >
              <View style={styles.actionButtonContent}>
                <FontAwesome6
                  iconStyle="solid"
                  name="lock"
                  size={20}
                  color={COLORS.PRIMARY}
                  style={styles.actionButtonIcon}
                />
                <View style={styles.actionButtonTextContainer}>
                  <Text style={styles.actionButtonTitle}>Reset PIN</Text>
                  <Text style={styles.actionButtonSubtitle}>
                    Change your security PIN
                  </Text>
                </View>
                <FontAwesome6
                  iconStyle="solid"
                  name="chevron-right"
                  size={16}
                  color={COLORS.PRIMARY}
                />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          button1Text="Yes"
          button2Text="Cancel"
          onButton1Press={
            this.state.messageType === 'confirmation'
              ? this.handleSendOtpConfirmation
              : undefined
          }
          onButton2Press={
            this.state.messageType === 'confirmation'
              ? this.handleConfirmationCancel
              : undefined
          }
          onPress={
            this.state.messageType !== 'confirmation'
              ? this.handleMessagePress
              : undefined
          }
        />

        <OtpMsg
          msg={
            'We have sent you OTP number to your email, Enter the OTP you have received to Verify your email.'
          }
          onPressCancel={() => {
            this.setState({ showOtpMsg: false });
          }}
          onReturnOtp={(otp: string): void => {
            if (otp !== '') {
              this.VaidateOTP(otp);
            }
          }}
          onResendOtp={(): void => {
            this.sendEmailOtp();
          }}
          onPressDone={function (otp: string): void {}}
          visible={this.state.showOtpMsg}
        />

        <Loader isShow={this.state.isLoading} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.LIGHT_BACKGROUND,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.BLACK,
    fontFamily: MainFont,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.GRAY_TEXT,
    fontFamily: MainFont,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: COLORS.WHITE,
  },
  profileImageContainer: {
    position: 'relative',
    marginRight: 20,
  },
  imageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.LIGHT_BACKGROUND,
    padding: 4,
  },
  profileImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  profileImagePlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImagePlaceholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.WHITE,
    fontFamily: MainFont,
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.WHITE,
    shadowColor: COLORS.SHADOW,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  editImageButtonText: {
    fontSize: 14,
    color: COLORS.WHITE,
    fontWeight: 'bold',
  },
  badgeIcon: {
    marginRight: 4,
  },
  memberInfo: {
    flex: 1,
  },
  memberId: {
    fontSize: 14,
    color: COLORS.GRAY_TEXT,
    fontFamily: MainFont,
    marginBottom: 4,
  },
  memberName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.BLACK,
    fontFamily: MainFont,
    marginBottom: 12,
  },
  editProfileButton: {
    backgroundColor: COLORS.LIGHT_BACKGROUND,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
  },
  editProfileButtonText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  sectionContainer: {
    marginTop: 8,
    backgroundColor: COLORS.WHITE,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.BLACK,
    fontFamily: MainFont,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  contactCard: {
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 20,
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.LIGHT_BACKGROUND,
    shadowColor: COLORS.SHADOW,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  unverifiedCard: {
    borderColor: COLORS.ERROR,
    borderWidth: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.BLACK,
    fontFamily: MainFont,
  },
  contactContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIcon: {
    marginRight: 12,
    width: 20,
    textAlign: 'center',
  },
  phoneIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  emailIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  contactValue: {
    fontSize: 16,
    color: COLORS.BLACK,
    fontFamily: MainFont,
    flex: 1,
  },
  countryCodeBold: {
    fontWeight: 'bold',
    color: COLORS.BLACK,
  },
  phoneNumber: {
    color: COLORS.BLACK,
  },
  verificationBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  verificationBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.WHITE,
    fontFamily: MainFont,
  },
  tapToVerifyText: {
    fontSize: 14,
    color: COLORS.ERROR,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  actionsSection: {
    marginTop: 8,
    backgroundColor: COLORS.WHITE,
  },
  actionButton: {
    marginHorizontal: 24,
    marginBottom: 12,
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.LIGHT_BACKGROUND,
    shadowColor: COLORS.SHADOW,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  actionButtonIcon: {
    marginRight: 16,
    width: 24,
    textAlign: 'center',
  },
  actionButtonTextContainer: {
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.BLACK,
    fontFamily: MainFont,
    marginBottom: 2,
  },
  actionButtonSubtitle: {
    fontSize: 14,
    color: COLORS.GRAY_TEXT,
    fontFamily: MainFont,
  },
});

export default React.memo(AccountSettingsScreen);
