/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/self-closing-comp */
import React from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TouchableHighlight,
  Keyboard,
  TouchableWithoutFeedback,
  Alert,
  Platform,
} from 'react-native';
import { Loginstyles } from '../Styles/Styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '../images/svg/Logo.svg';
import Cards from '../images/svg/Cards.svg';
import Face from '../images/svg/Facelogin.svg';
import RoundButton from '../Components/RoundButton';
import CustomTextInput from '../Components/CustomTextInput';
import OtpMsg from '../Components/OtpComponent';
import { Login } from '../controlers/LoginControler';
import Loader from '../Components/Loader';
import { getOtp, ResendOTP, ValidateOTP } from '../api/Api';
import MessageBox from '../Components/MessageBox';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { navigationRef, RootStack } from '../Components/Navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';

import { ColorFirst, MainFont } from '../data/data';
import TouchID from 'react-native-touch-id';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

interface myStates {
  PlayerID: string;
  password: string;
  showPassword: boolean;
  showOtp: boolean;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  biometricSupported: boolean;
  biometricType: string;
}

type myProps = NativeStackScreenProps<RootStack, 'LoginScreen'>;

class LoginScreen extends React.Component<myProps, myStates> {
  constructor(props: myProps) {
    super(props);
    this.state = {
      PlayerID: '',
      password: '',
      showPassword: false,
      showOtp: false,
      isLoading: false,
      showMessage: false,
      messageType: 'error',
      messageText: '',
      biometricSupported: false,
      biometricType: '',
    };
  }

  async componentDidMount() {
    this.checkBiometricSupport();
    this.checkForSavedCredentials();
  }

  checkBiometricSupport = async () => {
    try {
      const biometryType = await TouchID.isSupported();
      this.setState({
        biometricSupported: true,
        biometricType: biometryType || 'Biometrics',
      });
    } catch (error) {
      console.log('Biometric authentication not supported:', error);
      this.setState({
        biometricSupported: false,
        biometricType: '',
      });
    }
  };

  checkForSavedCredentials = async () => {
    try {
      const savedPlayerID = await AsyncStorage.getItem('LOGINMID');
      const savedPIN = await AsyncStorage.getItem('PIN');
      const biometricEnabled = await AsyncStorage.getItem('BIOMETRIC_ENABLED');

      if (savedPlayerID && savedPIN && biometricEnabled === 'true') {
        console.log('savedPlayerID :', savedPlayerID, 'savedPIN :', savedPIN);
        // Auto-trigger biometric login if credentials are saved and biometric is enabled
        if (this.state.biometricSupported) {
          setTimeout(() => {
            this.handleBiometricLogin();
          }, 500);
        }
      }
    } catch (error) {
      console.log('Error checking saved credentials:', error);
    }
  };

  handleBiometricLogin = async () => {
    if (!this.state.biometricSupported) {
      this.showMessageDialog(
        'error',
        'Biometric authentication is not supported on this device',
      );
      return;
    }

    const optionalConfigObject = {
      title: 'Authentication Required',
      imageColor: ColorFirst,
      imageErrorColor: '#ff0000',
      sensorDescription: 'Touch sensor',
      sensorErrorDescription: 'Failed',
      cancelText: 'Cancel',
      fallbackLabel: 'Show Passcode',
      unifiedErrors: false,
      passcodeFallback: false,
    };

    try {
      const biometricResult = await TouchID.authenticate(
        'Please authenticate to login',
        optionalConfigObject,
      );

      if (biometricResult) {
        const savedPlayerID = await AsyncStorage.getItem('LOGINMID');
        const savedPIN = await AsyncStorage.getItem('PIN');

        console.log('savedPlayerID :', savedPlayerID, 'savedPIN :', savedPIN);

        if (savedPlayerID && savedPIN) {
          this.setState({ isLoading: true });

          try {
            const result = await Login(savedPlayerID, savedPIN, '1');
            if (result.Status) {
              this.setState({
                showOtp: true,
                isLoading: false,
                PlayerID: result.PlayerID,
              });
            } else {
              this.setState({ isLoading: false });
              this.showMessageDialog(
                'error',
                'Login failed. Please try manual login.',
              );
            }
          } catch (error) {
            this.setState({ isLoading: false });
            this.showMessageDialog(
              'error',
              'Login failed. Please try manual login.',
            );
            console.error(error);
          }
        } else {
          this.showMessageDialog(
            'error',
            'No saved credentials found. Please login manually first.',
          );
        }
      }
    } catch (error: any) {
      if (error.name === 'UserCancel' || error.name === 'UserFallback') {
        // User cancelled biometric authentication
        console.log('User cancelled biometric authentication');
      } else if (error.name === 'SystemCancel') {
        this.showMessageDialog(
          'info',
          'Biometric authentication was cancelled by system',
        );
      } else if (error.name === 'BiometryNotAvailable') {
        this.showMessageDialog(
          'error',
          'Biometric authentication is not available',
        );
      } else if (error.name === 'BiometryNotEnrolled') {
        this.showMessageDialog(
          'error',
          'No biometric data is enrolled. Please set up biometric authentication in device settings.',
        );
      } else if (error.name === 'BiometryLockout') {
        this.showMessageDialog(
          'error',
          'Biometric authentication is locked out. Please try again later.',
        );
      } else {
        this.showMessageDialog('error', 'Biometric authentication failed');
      }
      console.log('Biometric authentication error:', error);
    }
  };

  enableBiometricLogin = async () => {
    if (!this.state.PlayerID || !this.state.password) {
      this.showMessageDialog('error', 'Please enter your credentials first');
      return;
    }

    Alert.alert(
      'Enable Biometric Login',
      `Would you like to enable ${this.state.biometricType} login for future sessions?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Enable',
          onPress: async () => {
            try {
              await AsyncStorage.setItem(
                'SAVED_PLAYER_ID',
                this.state.PlayerID,
              );
              await AsyncStorage.setItem('PIN', this.state.password);
              await AsyncStorage.setItem('BIOMETRIC_ENABLED', 'true');
              this.showMessageDialog(
                'success',
                'Biometric login enabled successfully',
              );
            } catch (error) {
              this.showMessageDialog(
                'error',
                'Failed to enable biometric login',
              );
            }
          },
        },
      ],
    );
  };

  disableBiometricLogin = async () => {
    try {
      await AsyncStorage.removeItem('BIOMETRIC_ENABLED');
      this.showMessageDialog('success', 'Biometric login disabled');
    } catch (error) {
      this.showMessageDialog('error', 'Failed to disable biometric login');
    }
  };

  handleUsernameChange = (text: string) => {
    this.setState({ PlayerID: text });
  };

  handlePasswordChange = (text: string) => {
    this.setState({ password: text });
  };

  togglePasswordVisibility = () => {
    this.setState({ showPassword: !this.state.showPassword });
  };

  handleLogin = async () => {
    this.setState({ isLoading: true });

    if (this.state.PlayerID === '' && this.state.password === '') {
      this.setState({ isLoading: false });
      return;
    }

    try {
      const result = await Login(this.state.PlayerID, this.state.password, '');
      if (result.Status) {
        this.setState({
          showOtp: true,
          isLoading: false,
          PlayerID: result.PlayerID,
        });

        if (this.state.biometricSupported) {
          const biometricEnabled = await AsyncStorage.getItem(
            'BIOMETRIC_ENABLED',
          );
          if (biometricEnabled !== 'true') {
            setTimeout(() => {
              this.enableBiometricLogin();
            }, 1000);
          }
        }
      } else {
        this.setState({ PlayerID: '', password: '', isLoading: false });
      }
    } catch (error) {
      this.setState({ PlayerID: '', password: '', isLoading: false });
      console.error(error);
    }
  };

  VaidateOTP = async (otp: string) => {
    this.setState({ isLoading: true });
    try {
      const result = await ValidateOTP(this.state.PlayerID, otp);

      if (result.strRturnRes) {
        this.setState(
          {
            showOtp: false,
            isLoading: false,
          },
          () => {
            const { navigation } = this.props;
            navigation.navigate<'HomeScreen'>('HomeScreen', {
              PlayerID: this.state.PlayerID,
            });
          },
        );
      } else {
        Keyboard.dismiss();
        this.setState({
          showOtp: false,
          isLoading: false,
        });
      }
    } catch (error) {
      this.setState({
        showOtp: false,
        isLoading: false,
      });
    }
  };

  ResendOtp = async () => {
    try {
      const result = await ResendOTP(this.state.PlayerID);

      if (result.strRturnRes) {
        this.setState({
          isLoading: false,
        });
        this.showMessageDialog('success', 'Resend OTP Successful');
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
        });
        this.showMessageDialog('error', 'Resend OTP Failed');
      }
    } catch (error) {
      this.setState({
        isLoading: false,
      });
      this.showMessageDialog('error', 'Server Connection error');
    }
  };

  getOtp = async () => {
    this.setState({ isLoading: true });
    try {
      const result = await getOtp(this.state.PlayerID, '');
      console.log('otp', result);

      this.setState({ isLoading: false });

      if (result.strRturnRes) {
        this.setState({ showOtp: true });
      } else {
        this.setState({ showOtp: false });
        this.showMessageDialog(
          'error',
          'Failed to send OTP. Please try again.',
        );
      }
    } catch (error) {
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Error sending OTP. Please try again.');
    }
  };

  signup = () => {
    const { navigation } = this.props;
    navigation.navigate('SignUpScreen');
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

  render(): React.ReactNode {
    const {
      PlayerID,
      password,
      showPassword,
      biometricSupported,
      biometricType,
    } = this.state;

    return (
      <SafeAreaView style={Loginstyles.container}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            {/* Background Card GIF - positioned behind everything */}

            {/* Foreground Content */}
            <View
              style={{
                flex: 1,

                justifyContent: 'center',
                zIndex: 1, // Ensure it's above the background
              }}
            >
              <TouchableOpacity onPress={navigationRef.goBack}>
                <FontAwesome6
                  name="angle-left"
                  size={22}
                  color="black"
                  iconStyle="solid"
                />
              </TouchableOpacity>
              <View style={Loginstyles.headerContainer}>
                {Platform.OS === 'android' && (
                  <FastImage
                    source={require('../images/Logo.png')}
                    resizeMode={FastImage.resizeMode.contain}
                    style={{ width: '50%', height: '80%' }}
                  />
                )}
                {Platform.OS === 'ios' && (
                  <Logo style={Loginstyles.logo} width={200} height={150} />
                )}
                {/* <Logo style={Loginstyles.logo} width={200} height={150} /> */}
              </View>
              <View
                style={{
                  top: -15,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 2, // Ensure it's behind other content
                  marginTop: 40,
                }}
              >
                <FastImage
                  style={{
                    width: '100%',
                    height: 250, // Adjust height as needed
                    position: 'absolute',
                  }}
                  source={require('../images/Cards.png')}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </View>

              <View style={Loginstyles.formContainer}>
                <CustomTextInput
                  label="Username"
                  value={PlayerID}
                  onChangeText={this.handleUsernameChange}
                  placeholder=""
                  keybordtype=""
                />

                <CustomTextInput
                  label="Password"
                  value={password}
                  onChangeText={this.handlePasswordChange}
                  placeholder=""
                  secureTextEntry={!showPassword}
                  showEyeButton={true}
                  onEyePress={this.togglePasswordVisibility}
                  keybordtype="numeric"
                />

                <View style={Loginstyles.loginButtonContainer}>
                  <TouchableOpacity
                    onPress={this.handleBiometricLogin}
                    style={[
                      Loginstyles.faceIdButton,
                      { opacity: biometricSupported ? 1 : 0.5 },
                    ]}
                    //disabled={!biometricSupported}
                  >
                    <Face width={60} height={60} />
                    {biometricSupported && (
                      <Text
                        style={{
                          fontSize: 10,
                          color: ColorFirst,
                          marginTop: 2,
                          textAlign: 'center',
                          fontFamily: MainFont,
                        }}
                      >
                        {biometricType}
                      </Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={this.handleLogin}
                    style={{
                      backgroundColor: ColorFirst,
                      width: '80%',
                      height: 40,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 5,
                      marginLeft: 10,
                    }}
                  >
                    <Text
                      style={{
                        textAlign: 'center',
                        fontFamily: MainFont,
                        width: '100%',
                        fontSize: 20,
                        color: 'white',
                        justifyContent: 'center',
                      }}
                    >
                      LOGIN
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableHighlight style={Loginstyles.troubleLink}>
                  <Text style={Loginstyles.troubleText}>
                    Trouble logging in?
                  </Text>
                </TouchableHighlight>

                <View style={Loginstyles.signUpContainer}>
                  <Text style={Loginstyles.signUpTitle}>
                    Be a Premier Rewards Member
                  </Text>
                  <TouchableOpacity onPress={this.signup}>
                    <Text style={Loginstyles.signUpLink}>Sign Up For Free</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>

        <OtpMsg
          msg={
            'We have sent you OTP number, Enter the OTP you have received to continue'
          }
          onPressCancel={() => {
            this.setState({ showOtp: false });
          }}
          onReturnOtp={(otp: string) => {
            console.log(otp);
            if (otp !== '') {
              this.VaidateOTP(otp);
            }
          }}
          onResendOtp={(): void => {
            this.ResendOtp();
          }}
          onPressDone={(otp: string) => {
            console.log(otp);
            this.setState({ showOtp: false });
          }}
          visible={this.state.showOtp}
        />
        <Loader isShow={this.state.isLoading} />
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
      </SafeAreaView>
    );
  }
}

export default React.memo(LoginScreen);
