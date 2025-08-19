/* eslint-disable react-native/no-inline-styles */
/* eslint-disable no-trailing-spaces */
import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Animated,
  TextInput,
} from 'react-native';

import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  MainFont,
  mainHeight,
  mainMargin,
} from '../data/data.tsx';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { changeEmailType } from '../model/model.tsx';
import { changeEmail } from '../api/Api.tsx';
import CustomTextInput from '../Components/CustomTextInput';
import RoundButton from '../Components/RoundButton.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

import { ChangeEmailProps } from '../Components/Navigation.tsx';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;

  Images: string[];
  HostData: Hosts[];
  showError: string;
  PIN: string;
  RetypeNewEmail: string;
  newEmail: string;
  showPassword: boolean;

  // Enhanced validation states
  pinError: string;
  emailError: string;
  retypeEmailError: string;
  isFormValid: boolean;

  // Animation values
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

interface myProps {
  navigation: any;
  router: any;
}

interface Hosts {
  M_Name: string;
  M_Mobile: string;
  M_Language: string;
  Img_Url: string;
}

class ChangeEmailScreen extends Component<ChangeEmailProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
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
      HostData: [],
      showError: '',
      PIN: '',
      RetypeNewEmail: '',
      newEmail: '',
      showPassword: false,

      // Enhanced validation states
      pinError: '',
      emailError: '',
      retypeEmailError: '',
      isFormValid: false,

      // Animation values
      fadeAnim: new Animated.Value(0),
      slideAnim: new Animated.Value(50),
    };
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;

    // Start entrance animation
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
    ]).start();
  }

  componentWillUnmount() {
    this.backHandler?.remove();
  }

  handleBackPress = () => {
    this.navigation.goBack();
    return true;
  };

  // Enhanced validation methods
  validatePin = (pin: string): string => {
    if (!pin) return 'PIN is required';
    if (pin.length !== 4) return 'PIN must be exactly 4 digits';
    if (!/^\d+$/.test(pin)) return 'PIN must contain only numbers';
    return '';
  };

  validateEmail = (email: string): string => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return '';
  };

  validateRetypeEmail = (retypeEmail: string, newEmail: string): string => {
    if (!retypeEmail) return 'Please retype your email';
    if (retypeEmail !== newEmail) return 'Emails do not match';
    return '';
  };

  // Real-time validation with debouncing
  handlePinChange = (text: string) => {
    // Only allow numeric input and max 4 characters
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    const pinError = this.validatePin(numericText);

    this.setState(
      {
        PIN: numericText,
        pinError,
      },
      this.checkFormValidity,
    );
  };

  handleEmailChange = (text: string) => {
    const emailError = this.validateEmail(text);
    const retypeEmailError = this.state.RetypeNewEmail
      ? this.validateRetypeEmail(this.state.RetypeNewEmail, text)
      : '';

    this.setState(
      {
        newEmail: text,
        emailError,
        retypeEmailError,
      },
      this.checkFormValidity,
    );
  };

  handleRetypeEmailChange = (text: string) => {
    const retypeEmailError = this.validateRetypeEmail(
      text,
      this.state.newEmail,
    );

    this.setState(
      {
        RetypeNewEmail: text,
        retypeEmailError,
      },
      this.checkFormValidity,
    );
  };

  checkFormValidity = () => {
    const { PIN, newEmail, RetypeNewEmail } = this.state;
    const pinError = this.validatePin(PIN);
    const emailError = this.validateEmail(newEmail);
    const retypeEmailError = this.validateRetypeEmail(RetypeNewEmail, newEmail);

    const isFormValid = !pinError && !emailError && !retypeEmailError;
    this.setState({ isFormValid });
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
    if (this.state.messageType === 'success') {
      this.hideMessage();
      setTimeout(() => {
        this.navigation.navigate('AccountSettingsScreen');
      }, 300);
    } else {
      this.hideMessage();
    }
  };

  handleEmailSubmit = async () => {
    // Final validation check
    const pinError = this.validatePin(this.state.PIN);
    const emailError = this.validateEmail(this.state.newEmail);
    const retypeEmailError = this.validateRetypeEmail(
      this.state.RetypeNewEmail,
      this.state.newEmail,
    );

    this.setState({ pinError, emailError, retypeEmailError });

    if (pinError || emailError || retypeEmailError) {
      this.showMessageDialog(
        'error',
        'Please fill all fields before submitting',
      );
      return;
    }

    try {
      this.setState({ isLoading: true });
      const MID = await AsyncStorage.getItem('MID');

      const data: changeEmailType = {
        strMID: MID || '',
        strPIN: this.state.PIN,
        strEMAIL: this.state.newEmail,
      };

      const result = await changeEmail(data);
      if (result.strRturnRes) {
        this.setState({
          showMessage: true,
          messageType: 'success',
          messageText:
            'Email changed successfully! You will receive a confirmation message.',
          isLoading: false,
        });
      } else {
        this.setState({
          showMessage: true,
          messageType: 'error',
          messageText:
            result.strMessage || 'Failed to change email. Please try again.',
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Email change error:', error);
      this.setState({
        showMessage: true,
        messageType: 'error',
        messageText:
          'Network error. Please check your connection and try again.',
        isLoading: false,
      });
    }
  };

  render(): React.ReactNode {
    const {
      PIN,
      newEmail,
      RetypeNewEmail,
      pinError,
      emailError,
      retypeEmailError,
      isFormValid,
      isLoading,
      showMessage,
      messageText,
      messageType,
      fadeAnim,
      slideAnim,
    } = this.state;

    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <KeyboardAvoidingView
          style={styles.keyboardAvoid}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              ref={this.scrollRef}
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Animated.View
                style={[
                  styles.container,
                  {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  },
                ]}
              >
                {/* Header Section */}
                <View style={styles.headerSection}>
                  <Text style={styles.title}>Change Email</Text>
                  <Text style={styles.subtitle}>
                    Update your email address securely
                  </Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                  {/* PIN Input */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="number-pad"
                      value={PIN}
                      onChangeText={this.handlePinChange}
                      placeholderTextColor="#999"
                      placeholder="Security PIN (4 digits)"
                      secureTextEntry={true}
                      maxLength={4}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        // Focus next input
                      }}
                    />
                  </View>

                  {/* New Email Input */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="number-pad"
                      value={PIN}
                      onChangeText={this.handlePinChange}
                      placeholder="Security PIN (4 digits)"
                      placeholderTextColor="#999" // Added proper placeholder color
                      secureTextEntry={true}
                      maxLength={4}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        // Focus next input
                      }}
                    />
                  </View>

                  {/* New Email Input - FIXED */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="email-address"
                      value={newEmail}
                      onChangeText={this.handleEmailChange}
                      placeholder="New Email Address"
                      placeholderTextColor="#999" // Changed from black to gray
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        // Focus next input
                      }}
                    />
                  </View>

                  {/* Retype Email Input - FIXED */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="email-address"
                      value={RetypeNewEmail}
                      onChangeText={this.handleRetypeEmailChange}
                      placeholder="Confirm Email Address"
                      placeholderTextColor="#999" // Added proper placeholder color
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                      onSubmitEditing={this.handleEmailSubmit}
                    />
                  </View>
                </View>

                {/* Info Section */}
                <View style={styles.infoSection}>
                  <View style={styles.infoCard}>
                    <FontAwesome6
                      name="circle-exclamation"
                      iconStyle="solid"
                      color={ColorFirst}
                      size={30}
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 5,
                      }}
                    />

                    <Text style={styles.infoText}>
                      You will receive a confirmation message after successfully
                      changing your email address.
                    </Text>
                  </View>
                </View>

                {/* Submit Button */}
                <View style={styles.buttonSection}>
                  <RoundButton
                    title="UPDATE EMAIL"
                    onPress={this.handleEmailSubmit}
                    disabled={!isFormValid || isLoading}
                    style={[
                      styles.submitButton,
                      (!isFormValid || isLoading) &&
                        styles.submitButtonDisabled,
                    ]}
                  />
                </View>

                {/* Security Note */}
                <View style={styles.securityNote}>
                  <Text style={styles.securityText}>
                    🔒 Your information is encrypted and secure
                  </Text>
                </View>
              </Animated.View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>

        <MessageBox
          visible={showMessage}
          message={messageText}
          type={messageType}
          onPress={this.handleMessagePress}
        />

        {isLoading && <Loader isShow={isLoading} />}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  container: {
    flex: 1,
    paddingTop: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
    fontFamily: MainFont,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  iconText: {
    fontSize: 32,
    fontFamily: MainFont,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    letterSpacing: -0.5,
    fontFamily: MainFont,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: MainFont,
  },
  formSection: {
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
    marginVertical: 40,
  },
  infoSection: {
    marginBottom: 30,
  },
  inputText: {
    borderBottomWidth: 1,
    borderBottomColor: 'black',
    fontSize: 22,
    fontFamily: MainFont,
  },
  infoCard: {
    backgroundColor: '#d2cfb5ff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: ColorFirst,
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    fontFamily: MainFont,
  },
  buttonSection: {
    marginBottom: 20,
  },
  submitButton: {
    marginTop: 10,
    width: '100%',
    flex: 1,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  securityNote: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  securityText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    fontFamily: MainFont,
  },
});

export default React.memo(ChangeEmailScreen);
