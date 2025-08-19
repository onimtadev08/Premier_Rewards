/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Keyboard,
  Dimensions,
} from 'react-native';

import { getBase64ImageFromUrl, permissionStatus } from '../utilitis/utilities';

import { FirstTimeSignIn, getOtp, ValidateOTP } from '../api/Api';

import { CountryItem, CountryPicker } from 'react-native-country-codes-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  mainHeight,
  mainMargin,
} from '../data/data';
import { UrlTile } from 'react-native-maps';
import { FMChandle } from '../handler/FMCTokenHandler';
import { RootStack } from '../Components/Navigation';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import TextInput from '../Components/TextInput';
import MyDatePicker from '../Components/MyDatePicker';
import OtpMsg from '../Components/OtpComponent';
import Loader from '../Components/Loader';
import MessageBox from '../Components/MessageBox';
import { SafeAreaView } from 'react-native-safe-area-context';
import SignUpTextInput from '../Components/SignUpTextInput';
const { width: screenWidth } = Dimensions.get('window');

interface BallysLoginState {
  PlayerID: string;
  PIN: string;

  fname: string;
  lname: string;
  mnumber: string;
  email: string;
  referralCode: string;
  Token?: string;
  showError: boolean;
  isLoading: boolean;
  checked: boolean;
  selectedImage: any;

  // Unified message state instead of separate states
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;

  showOtpMsg: boolean;
  openDatePicker: boolean;
  TempPIN: Date;
  VerfyOtp: string;
  CountryCode: string;
  CountryPicker: boolean;
  ShowCountryCode: string;
  base64Image: any;
  scrollHeight: number;
}

type myProps = NativeStackScreenProps<RootStack, 'SignUpScreen'>;
class SignUpScreen extends React.Component<myProps, BallysLoginState> {
  constructor(props: myProps) {
    super(props);
    this.state = {
      PlayerID: '',
      PIN: '',
      lname: '',
      fname: '',
      email: '',
      mnumber: '',
      referralCode: '',
      Token: '',
      showError: false,
      isLoading: false,
      checked: false,
      selectedImage: '',

      // Unified message state
      showMessage: false,
      messageType: 'info',
      messageText: '',

      showOtpMsg: false,
      openDatePicker: false,
      TempPIN: new Date(),
      VerfyOtp: '',
      CountryCode: '+94',
      CountryPicker: false,
      ShowCountryCode: '+94',
      base64Image: '',
      scrollHeight: Dimensions.get('window').height,
    };
  }

  async componentDidMount() {
    await permissionStatus();
  }

  // Helper method to show messages (same as ChangePinScreen)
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

  // Helper method to hide message (same as ChangePinScreen)
  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  // Handle message button press (same pattern as ChangePinScreen)
  handleMessagePress = () => {
    if (this.state.messageType === 'success') {
      // After success message, show OTP
      this.hideMessage();
      setTimeout(() => {
        this.setState({ showOtpMsg: true });
      }, 300);
    } else {
      this.hideMessage();
    }
  };

  handleNavigate = () => {
    const { navigation } = this.props;

    navigation.replace('HomeScreen', { PlayerID: this.state.PlayerID });
    this.setState({ isLoading: false });
  };

  VaidateOTP = async (otp: string) => {
    this.setState({ isLoading: true });
    try {
      const result = await ValidateOTP(this.state.PlayerID, otp);

      if (result.strRturnRes) {
        AsyncStorage.setItem('MID', result.strReturnMID);

        this.setState({
          isLoading: false,
          showOtpMsg: false,
        });

        this.handleNavigate();
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
        });
        this.showMessageDialog('error', 'Invalid OTP. Please try again.');
      }
    } catch (error) {
      this.setState({
        isLoading: false,
      });
      this.showMessageDialog(
        'error',
        'Server connection error. Please try again.',
      );
    } finally {
    }
  };

  handleLogin = async () => {
    var tempShowError = false;
    if (this.state.fname === '') {
      tempShowError = true;
    }
    if (this.state.lname === '') {
      tempShowError = true;
    }
    if (this.state.mnumber === '') {
      tempShowError = true;
    }
    if (this.state.email === '') {
      tempShowError = true;
    }
    if (this.state.PlayerID === '') {
      tempShowError = true;
    }
    if (this.state.PIN === '') {
      tempShowError = true;
    }
    if (this.state.base64Image === '') {
      tempShowError = true;
    }

    this.setState({ showError: tempShowError });

    if (!tempShowError && this.state.checked) {
      this.setState({ showError: false, isLoading: true });

      try {
        const result: any = await FirstTimeSignIn(
          this.state.fname,
          this.state.lname,
          this.state.CountryCode.replace('+', '') + '' + this.state.mnumber,
          this.state.email,
          this.state.PlayerID,
          this.state.PIN,
          this.state.base64Image.replace('data:image/jpeg;base64,', ''),
        );

        this.setState({ isLoading: false });

        console.log('signup result : ', result);

        if (result.strRturnRes) {
          await AsyncStorage.setItem(
            'strMName',
            `${this.state.fname} ${this.state.lname}`,
          );
          await FMChandle(this.state.PlayerID);
          console.log('result.strAccountState : ', result.strAccountState);

          if (result.strAccountState === 'T') {
            AsyncStorage.setItem('Method', '1');
          } else {
            AsyncStorage.setItem('Method', '0');
          }
          this.showMessageDialog('success', 'Sign Up Successful!');
        } else {
          this.showMessageDialog('error', 'Sign up failed. Please try again.');
        }
      } catch (error) {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Error in sign up. Please try again.');
        console.error(error);
      } finally {
      }
    } else {
      if (!this.state.checked) {
        this.showMessageDialog(
          'error',
          'Please agree to the Terms & Conditions',
        );
      } else if (tempShowError) {
        this.showMessageDialog('error', 'Please fill in all required fields');
      }
    }
  };

  getOtp = async () => {
    this.setState({ isLoading: true });
    try {
      const result = await getOtp(this.state.PlayerID, '');

      this.setState({ isLoading: false });

      if (result.strRturnRes) {
        this.setState({ showOtpMsg: true });
      } else {
        this.setState({ showOtpMsg: false });
        this.showMessageDialog(
          'error',
          'Failed to send OTP. Please try again.',
        );
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Error sending OTP. Please try again.');
    } finally {
    }
  };

  refresh({ Img, ImgApi }: { Img: string; ImgApi: string }) {
    getBase64ImageFromUrl(Img)
      .then(result => {
        this.setState(
          {
            selectedImage: Img,
            base64Image: result === null ? '' : result,
          },
          () => {},
        );
      })
      .catch(err => console.error(err));
  }

  renderFormSection = (children: React.ReactNode, isLast: boolean = false) => {
    return (
      <View style={[styles.formSection, isLast && styles.formSectionLast]}>
        {children}
      </View>
    );
  };

  render(): React.ReactNode {
    return (
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View
            style={{
              alignItems: 'center',
              marginTop: 20,
              justifyContent: 'center',
            }}
          >
            <TouchableOpacity
              onPress={() => {
                this.props.navigation.navigate('EyeDetectScreen', {
                  onGoBack: (value: { Img: string; ImgApi: string }) =>
                    this.refresh({ Img: value.Img, ImgApi: value.ImgApi }),
                  AA: 'tt',
                });
              }}
            >
              <Image
                source={
                  this.state.selectedImage === ''
                    ? require('../images/signupimg.jpg')
                    : { uri: this.state.selectedImage }
                }
                resizeMode="cover"
                style={styles.profileImage}
              />
            </TouchableOpacity>
          </View>
          {/* Personal Information Section */}
          {this.renderFormSection(
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Last Name / Surname</Text>
                <Text style={styles.helpText}>
                  (As printed on your premier rewards or passport.)
                </Text>
                <SignUpTextInput
                  value={this.state.lname}
                  onChangeText={(text: string) => {
                    this.setState({ lname: text });
                  }}
                  showError={this.state.lname === '' && this.state.showError}
                  fieldName={''}
                  fieldErrorMsg={'Field empty'}
                  style={styles.modernInput}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>First Name</Text>
                <Text style={styles.helpText}>
                  (As printed on your premier rewards or passport.)
                </Text>
                <SignUpTextInput
                  value={this.state.fname}
                  onChangeText={(text: string) => {
                    this.setState({ fname: text });
                  }}
                  showError={this.state.fname === '' && this.state.showError}
                  fieldName={''}
                  fieldErrorMsg={'Field empty'}
                  style={styles.modernInput}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Date of Birth</Text>
                <Text style={styles.helpText}>
                  (You need to be at least 18 years old to join.)
                </Text>
                <TouchableOpacity
                  style={styles.datePickerTouchable}
                  onPressIn={() => {
                    Keyboard.dismiss();
                    this.setState({ openDatePicker: true });
                  }}
                >
                  <View pointerEvents="none">
                    <SignUpTextInput
                      editable={false}
                      value={this.state.PIN}
                      onChangeText={(text: string) => {
                        this.setState({ PIN: text });
                      }}
                      showError={this.state.PIN === '' && this.state.showError}
                      fieldName={''}
                      fieldErrorMsg={'Field empty'}
                      style={styles.modernInput}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </>,
          )}

          {/* Contact Information Section */}
          {this.renderFormSection(
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <View style={styles.phoneInputContainer}>
                  <TouchableOpacity
                    style={styles.countrySelector}
                    onPress={() => {
                      this.setState({ CountryPicker: true });
                    }}
                  >
                    <View style={styles.countrySelectorContent}>
                      <Text style={styles.flagText}>🇱🇰</Text>
                      <Text style={styles.countryCodeText}>
                        {this.state.ShowCountryCode}
                      </Text>
                      <Text style={styles.dropdownArrow}>▼</Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.phoneNumberInput}>
                    <SignUpTextInput
                      value={this.state.mnumber}
                      onChangeText={(text: string) => {
                        this.setState({ mnumber: text });
                      }}
                      showError={
                        this.state.mnumber === '' && this.state.showError
                      }
                      fieldName={''}
                      fieldErrorMsg={'Field empty'}
                      keyboardType="phone-pad"
                      style={styles.modernInput}
                      placeholder="Enter mobile number"
                    />
                  </View>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email Address</Text>
                <SignUpTextInput
                  value={this.state.email}
                  onChangeText={(text: string) => {
                    this.setState({ email: text });
                  }}
                  showError={this.state.email === '' && this.state.showError}
                  fieldName={''}
                  fieldErrorMsg={'Field empty'}
                  keyboardType="email-address"
                  style={styles.modernInput}
                  placeholder="Enter email address"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Passport No / member ID</Text>
                <SignUpTextInput
                  value={this.state.PlayerID}
                  onChangeText={(text: string) => {
                    this.setState({ PlayerID: text });
                  }}
                  showError={this.state.PlayerID === '' && this.state.showError}
                  fieldName={'Passport No (Member ID)'}
                  fieldErrorMsg={'Field empty'}
                />
              </View>
            </>,
            true,
          )}

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={this.handleLogin}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          {/* Terms and Conditions */}
          <View style={styles.termsContainer}>
            <TouchableOpacity
              onPress={() => {
                this.setState({ checked: !this.state.checked });
              }}
              style={styles.checkboxContainer}
            >
              <View
                style={[
                  styles.checkbox,
                  this.state.checked && styles.checkboxChecked,
                ]}
              >
                {this.state.checked && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.termsTextContainer}>
                <Text style={styles.termsText}>
                  I have read and agreed to the Terms & Conditions
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Country Picker */}
        <CountryPicker
          style={{
            modal: {
              height: 450,
              minHeight: 350,
            },
          }}
          initialState="+94"
          show={this.state.CountryPicker}
          pickerButtonOnPress={(item: CountryItem) => {
            this.setState({
              ShowCountryCode: item.dial_code,
              CountryCode: item.dial_code,
            });
            this.setState({ CountryPicker: false });
          }}
          onBackdropPress={() => {
            this.setState({ CountryPicker: false });
          }}
          lang={'en'}
        />

        {/* Overlays - Arranged by z-index priority (lowest to highest) */}

        {/* Date Picker Overlay */}
        {this.state.openDatePicker ? (
          <View style={styles.overlayContainer}>
            <MyDatePicker
              date={this.state.TempPIN}
              onDateChange={(date: Date): void => {
                this.setState({ TempPIN: date });
              }}
              format="DD/MM/YYYY"
              mode="date"
              onPressCancel={(): void => {
                this.setState({ openDatePicker: false });
              }}
              onDone={(data: string): void => {
                this.setState({ openDatePicker: false, PIN: data });
              }}
              visible={this.state.openDatePicker}
            />
          </View>
        ) : null}

        {/* OTP Overlay */}
        {this.state.showOtpMsg ? (
          <View style={styles.otpOverlayContainer}>
            <OtpMsg
              msg={
                'We have sent you OTP number, Enter the OTP you have received to continue'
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
                this.getOtp();
              }}
              onPressDone={() => {
                this.setState({ showOtpMsg: false });
              }}
              visible={this.state.showOtpMsg}
            />
          </View>
        ) : null}

        {/* Loader Overlay */}
        {this.state.isLoading ? <Loader isShow={this.state.isLoading} /> : null}

        {/* Single MessageBox component replaces all separate message components */}
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
      </View>
    );
  }
}

// define your styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  backIcon: {
    fontSize: 24,
    color: '#374151',
    fontWeight: '600',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 24,
  },
  headerSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
    marginBottom: 40,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: ColorFirst,
  },
  scrollViewContent: {
    paddingBottom: 40,
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  formSectionLast: {
    marginBottom: 0,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  helpText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 18,
  },
  modernInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  datePickerTouchable: {
    width: '100%',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  countrySelector: {
    flex: 0.4,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  countrySelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  flagText: {
    fontSize: 16,
  },
  countryCodeText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  dropdownArrow: {
    fontSize: 10,
    color: '#6B7280',
  },
  phoneNumberInput: {
    flex: 1,
  },
  continueButton: {
    backgroundColor: ColorFirst,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 16,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  termsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  termsTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  termsText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  // Overlay styles with proper z-index hierarchy
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 60,
  },
  otpOverlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 70,
  },
});

export default React.memo(SignUpScreen);
