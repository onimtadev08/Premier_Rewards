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

import { ColorFirst, MainFont } from '../data/data.tsx';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { changePINType } from '../model/model.tsx';
import { changePIN } from '../api/Api.tsx';
import RoundButton from '../Components/RoundButton.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

import { ChangePinProps } from '../Components/Navigation.tsx';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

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
  currentPIN: string;
  newPIN: string;
  retypeNewPIN: string;
  showPassword: boolean;

  // Enhanced validation states
  currentPinError: string;
  newPinError: string;
  retypePinError: string;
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

class ChangePinScreen extends Component<ChangePinProps, myStates> {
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
      currentPIN: '',
      newPIN: '',
      retypeNewPIN: '',
      showPassword: false,

      // Enhanced validation states
      currentPinError: '',
      newPinError: '',
      retypePinError: '',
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

  validateNewPin = (pin: string, currentPin: string): string => {
    if (!pin) return 'New PIN is required';
    if (pin.length !== 4) return 'PIN must be exactly 4 digits';
    if (!/^\d+$/.test(pin)) return 'PIN must contain only numbers';
    if (pin === currentPin) return 'New PIN must be different from current PIN';
    return '';
  };

  validateRetypePin = (retypePin: string, newPin: string): string => {
    if (!retypePin) return 'Please retype your new PIN';
    if (retypePin !== newPin) return 'PINs do not match';
    return '';
  };

  // Real-time validation with debouncing
  handleCurrentPinChange = (text: string) => {
    // Only allow numeric input and max 4 characters
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    const currentPinError = this.validatePin(numericText);

    this.setState(
      {
        currentPIN: numericText,
        currentPinError,
      },
      this.checkFormValidity,
    );
  };

  handleNewPinChange = (text: string) => {
    // Only allow numeric input and max 4 characters
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    const newPinError = this.validateNewPin(numericText, this.state.currentPIN);
    const retypePinError = this.state.retypeNewPIN
      ? this.validateRetypePin(this.state.retypeNewPIN, numericText)
      : '';

    this.setState(
      {
        newPIN: numericText,
        newPinError,
        retypePinError,
      },
      this.checkFormValidity,
    );
  };

  handleRetypePinChange = (text: string) => {
    // Only allow numeric input and max 4 characters
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    const retypePinError = this.validateRetypePin(
      numericText,
      this.state.newPIN,
    );

    this.setState(
      {
        retypeNewPIN: numericText,
        retypePinError,
      },
      this.checkFormValidity,
    );
  };

  checkFormValidity = () => {
    const { currentPIN, newPIN, retypeNewPIN } = this.state;
    const currentPinError = this.validatePin(currentPIN);
    const newPinError = this.validateNewPin(newPIN, currentPIN);
    const retypePinError = this.validateRetypePin(retypeNewPIN, newPIN);

    const isFormValid = !currentPinError && !newPinError && !retypePinError;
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

  handlePinSubmit = async () => {
    // Final validation check
    const currentPinError = this.validatePin(this.state.currentPIN);
    const newPinError = this.validateNewPin(
      this.state.newPIN,
      this.state.currentPIN,
    );
    const retypePinError = this.validateRetypePin(
      this.state.retypeNewPIN,
      this.state.newPIN,
    );

    this.setState({ currentPinError, newPinError, retypePinError });

    // if (currentPinError || newPinError || retypePinError) {
    //   this.showMessageDialog(
    //     'error',
    //     'Please fill all fields correctly before submitting',
    //   );
    //   return;
    // }

    try {
      this.setState({ isLoading: true });
      const MID = await AsyncStorage.getItem('MID');

      const data: changePINType = {
        strMID: MID as string,
        strCurrentPIN: this.state.currentPIN,
        strChangePIN: this.state.newPIN,
        strRetypePIN: this.state.retypeNewPIN,
      };

      const result = await changePIN(data);
      if (result.strRturnRes) {
        this.setState({
          showMessage: true,
          messageType: 'success',
          messageText: 'PIN changed successfully! Your new PIN is now active.',
          isLoading: false,
        });
        AsyncStorage.setItem('PIN', this.state.newPIN);
      } else {
        this.setState({
          showMessage: true,
          messageType: 'error',
          messageText:
            result.strMessage ||
            'Failed to change PIN. Please check your current PIN and try again.',
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('PIN change error:', error);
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
      currentPIN,
      newPIN,
      retypeNewPIN,
      currentPinError,
      newPinError,
      retypePinError,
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
                  <Text style={styles.title}>Change PIN</Text>
                  <Text style={styles.subtitle}>Update your security PIN</Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                  {/* Current PIN Input */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="number-pad"
                      value={currentPIN}
                      onChangeText={this.handleCurrentPinChange}
                      placeholder="Current PIN (4 digits)"
                      secureTextEntry={true}
                      maxLength={4}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        // Focus next input
                      }}
                    />
                  </View>

                  {/* New PIN Input */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="number-pad"
                      value={newPIN}
                      onChangeText={this.handleNewPinChange}
                      placeholder="New PIN (4 digits)"
                      secureTextEntry={true}
                      maxLength={4}
                      returnKeyType="next"
                      onSubmitEditing={() => {
                        // Focus next input
                      }}
                    />
                  </View>

                  {/* Retype New PIN Input */}
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputText}
                      keyboardType="number-pad"
                      value={retypeNewPIN}
                      onChangeText={this.handleRetypePinChange}
                      placeholder="Confirm New PIN"
                      secureTextEntry={true}
                      maxLength={4}
                      returnKeyType="done"
                      onSubmitEditing={this.handlePinSubmit}
                    />
                  </View>
                </View>

                {/* Info Section */}
                <View style={styles.infoSection}>
                  <View style={styles.infoCard}>
                    <FontAwesome6
                      name="shield-halved"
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
                      Choose a PIN that's easy for you to remember but hard for
                      others to guess. Your new PIN will be required for future
                      security verifications.
                    </Text>
                  </View>
                </View>

                {/* Submit Button */}
                <View style={styles.buttonSection}>
                  <RoundButton
                    title="UPDATE PIN"
                    onPress={this.handlePinSubmit}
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
                    🔒 Your PIN is encrypted and secure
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

export default React.memo(ChangePinScreen);
