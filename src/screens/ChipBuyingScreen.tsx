/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  Text,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  Modal,
  TouchableOpacity,
  Platform,
  Linking,
  Animated,
  ActivityIndicator,
  TextInput,
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import WebView from 'react-native-webview';

import {
  ColorFirst,
  ColorFour,
  ColorSecond,
  ColorTherd,
  MainFont,
  mainHeight,
  mainMargin,
} from '../data/data.tsx';

import {
  RedeemOtpType,
  RedeemVoucherType,
  SendSlipTypes,
} from '../model/model.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GetEmailValidateData,
  RedeemValidateOtp,
  RedeemVoucherRequest,
  SendEmailSlip,
  ValidateEmailOTP,
  ValidateOTP,
} from '../api/Api.tsx';

import { ThousandSeparator } from '../utilitis/utilities.ts';
import { SafeAreaView } from 'react-native';
import Loader from '../Components/Loader.tsx';
import TransactionSlipHTML from '../Components/TransactionSlipHTML.tsx';
import MessageBox from '../Components/MessageBox.tsx';

import RoundButton from '../Components/RoundButton.tsx';
import QRMassageBox from '../Components/QRMassageBox.tsx';
import OtpMsg from '../Components/OtpComponent.tsx';

// import RNHTMLtoPDF from 'react-native-html-to-pdf';
// import Share from 'react-native-share';
// import RNFS from 'react-native-fs';

const { width: screenWidth } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  chipBuyingAmmount: string;
  Accounts: any[];
  showError: string;
  showQRBox: boolean;
  QRMessage: string;
  QRValue: string;
  screenType: number;
  transactionData: any;
  showImagePreview: boolean;
  webViewHTMLContent?: string;
  webViewLoaded?: boolean;
  memberData: memberData;
  SendURL: string;
  inputFocused: boolean;
  validationMessage: string;
  selectedQuickAmount: number | null;
}

interface myProps {
  navigation: any;
  route: any;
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

class ChipBuyingScreen extends React.Component<myProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;
  webViewRef: React.RefObject<WebView | null>;

  constructor(props: any) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();
    this.webViewRef = React.createRef<WebView>();

    // Safe initialization of AccountValue with fallback
    const accountValue = this.props.route.params?.AccountValue || '1000';

    this.state = {
      SendURL: '',
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,
      chipBuyingAmmount: '',
      showError: '',
      Accounts: [
        {
          Account: 'LKRc',
          AccountValue: accountValue, // Now safely initialized
          FixedDeposit: '100,000',
          Total: '1,100,000',
        },
      ],
      showQRBox: false,
      QRMessage: '0',
      QRValue: '0',
      screenType: this.props.route.params?.screenType,
      transactionData: null,
      showImagePreview: false,
      memberData: {
        memberId: '',
        memberName: 'Member Name',
        phoneNumber: 'Mobile Number',
        email: 'E mail',
        profileImage:
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5YWJrLYtPPg3CkBee6m68omPJHHNvi0Kvw&s',
        isMobileVerified: false,
        isEmailVerified: false,
      },
      webViewHTMLContent: '',
      webViewLoaded: false,
      inputFocused: false,
      validationMessage: '',
      selectedQuickAmount: null,
    };
  }
  componentWillUnmount() {
    if (this.backHandler) {
      this.backHandler.remove();
    }
  }

  componentDidUpdate(prevProps: myProps, prevState: myStates) {
    // console.log('component did update', {
    //   time: new Date().toISOString(),
    //   prevProps,
    //   prevState,
    //   currentProps: this.props,
    //   currentState: this.state,
    // });
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    this.loadMemberData();
  }

  getQuickAmounts = (balance: string | number) => {
    const numBalance =
      typeof balance === 'string' ? Number(balance.replace(/,/g, '')) : balance;

    return [
      Math.floor(numBalance * 0.25),
      Math.floor(numBalance * 0.5),
      Math.floor(numBalance * 0.75),
      numBalance,
    ].filter(amount => amount > 0);
  };

  validateAmount = (amount: string) => {
    if (!amount || amount === '') return '';

    const numAmount = Number(amount);
    const accountBalance = Number(
      String(
        this.props.route.params?.AccountValue ||
          this.state.Accounts[0]?.AccountValue ||
          0,
      ).replace(/,/g, ''),
    );

    if (numAmount <= 0) {
      return 'Please enter a valid amount greater than 0';
    }

    if (numAmount > accountBalance) {
      return 'Amount exceeds your available balance';
    }

    return '';
  };

  handleQuickAmountPress = (amount: number) => {
    this.setState({
      selectedQuickAmount: amount,
      chipBuyingAmmount: amount.toString(),
      validationMessage: this.validateAmount(amount.toString()),
    });
  };

  handleAmountChange = (text: string) => {
    this.setState({
      chipBuyingAmmount: text,
      selectedQuickAmount: null,
      validationMessage: this.validateAmount(text),
    });
  };

  handleRequestPress = () => {
    this.HandleVoucherRequest();
  };

  // Load member data
  loadMemberData = async () => {
    try {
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
      console.error('Error loading member data:', error);
      this.setState({ isLoading: false });
      this.showMessageDialog('error', 'Failed to load member data');
    }
  };
  getScreenTitle = () => {
    switch (this.state.screenType) {
      case 1:
        return 'Chip Buying';
      case 2:
        return 'Online Transaction';
      case 3:
        return 'LKRc Withdrawal';
      default:
        return 'My Wallet';
    }
  };

  // Show Image Preview
  showImagePreview = async () => {
    if (!this.state.transactionData) {
      this.showMessageDialog('error', 'No transaction data available');
      return;
    }

    this.setState({
      showOtpMsg: false,
      showImagePreview: true,
      webViewLoaded: false,
    });
  };

  closeImagePreview = () => {
    this.setState({
      showImagePreview: false,
      webViewHTMLContent: '',
      webViewLoaded: false,
    });

    this.navigation.goBack();
  };
  sendcloseImagePreview = () => {
    this.setState({
      showImagePreview: false,
      webViewHTMLContent: '',
      webViewLoaded: false,
    });
    this.showMessageDialog('success', 'Transaction slip sent successfully!');
    this.navigation.goBack();
  };

  HandleVoucherRequest = async () => {
    try {
      this.setState({ isLoading: true });

      if (this.state.chipBuyingAmmount === '') {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Please Enter Your Amount');
        return;
      }

      // Safe way to get account value with proper null/undefined checks
      const rawAccountValue = this.state.Accounts[0]?.AccountValue;

      // Check if AccountValue exists and is a valid string
      if (!rawAccountValue) {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Account balance not available');
        return;
      }

      // Convert to string if it's a number, then remove commas
      const accountValueString = String(rawAccountValue);
      const accountValue = Number(accountValueString.replace(/,/g, ''));

      const chipAmount = Number(this.state.chipBuyingAmmount);

      // Validate that accountValue is a valid number
      if (isNaN(accountValue) || accountValue <= 0) {
        this.setState({ isLoading: false });
        this.showMessageDialog('error', 'Invalid account balance');
        return;
      }

      if (chipAmount > accountValue) {
        this.setState({ isLoading: false });
        this.showMessageDialog(
          'error',
          'Amount must be less than your account Balance',
        );
        return;
      }

      if (chipAmount <= 0) {
        this.setState({ isLoading: false });
        this.showMessageDialog(
          'error',
          'Please enter a valid amount greater than 0',
        );
        return;
      }

      const MID = await AsyncStorage.getItem('MID');
      let redeemType = '';
      switch (this.state.screenType) {
        case 1:
          redeemType = 'CHIP_BUYING';
          break;
        case 2:
          redeemType = 'ONLINE_TR';
          break;
        case 3:
          redeemType = 'CASH_WITHD';
          break;
        default:
          redeemType = 'CHIP_BUYING';
      }

      const data: RedeemVoucherType = {
        MID: MID || '',
        Redeem_Type: redeemType,
        VoucherAmt: Number(this.state.chipBuyingAmmount),
      };

      const result = await RedeemVoucherRequest(data);

      if (result.success) {
        // Set transaction data first
        this.setState({
          transactionData: result,
        });

        // Replace the problematic section in HandleVoucherRequest with this:

        if (this.props.route.params?.screenType === 1) {
          // For chip buying, set all state values FIRST
          this.setState(
            {
              QRValue: result.GSerial,
              QRMessage: result.ReturnAmount,
              chipBuyingAmmount: '',
              isLoading: false, // Turn off loading FIRST
            },
            () => {
              console.log('QR Message:', this.state.QRMessage);

              // Add a small delay to ensure loading is fully hidden before showing message
              setTimeout(() => {
                this.showMessageDialog(
                  'success',
                  `Chip buying Request successful! Amount: ${ThousandSeparator(
                    result.ReturnAmount || '0',
                  )}`,
                );
              }, 300); // 300ms delay to ensure smooth transition

              console.log('Chip buying Request successful! Amount');
            },
          );
        } else {
          this.setState(
            {
              chipBuyingAmmount: '',
              isLoading: false, // Turn off loading first
            },
            () => {
              // Add delay for other screen types too
              setTimeout(() => {
                this.RedeemValidation();
              }, 200);
            },
          );
        }
      } else {
        this.setState(
          {
            isLoading: false,
            chipBuyingAmmount: '',
          },
          () => {
            this.showMessageDialog('error', 'Failed to process request');
          },
        );
      }
    } catch (error: any) {
      console.error('Request error:', error);
      this.setState(
        {
          isLoading: false,
          chipBuyingAmmount: '',
        },
        () => {
          this.showMessageDialog('error', error.message);
        },
      );
    }
  };

  generateTransactionId = (gSerial: string) => {
    if (!gSerial || gSerial.length < 5) {
      return '*****' + gSerial; // If GSerial is less than 5 characters, just prepend asterisks
    }
    const lastFiveChars = gSerial.slice(-5); // Get last 5 characters
    return '*****' + lastFiveChars;
  };

  handleBackPress = () => {
    if (this.state.showImagePreview) {
      this.closeImagePreview();
      return true;
    }
    return false;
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
    console.log(this.state.messageText);
  };

  hideMessage = () => {
    this.setState({
      showMessage: false,
    });
  };

  handleMessagePress = () => {
    if (this.state.messageType === 'success') {
      this.setState({ showMessage: false }, () => {
        if (this.state.screenType === 1) {
          this.setState({ showQRBox: true });
        } else if (this.state.showImagePreview) {
          // If we're in preview modal and it's a success message, close the modal and go back
          this.sendcloseImagePreview();
        } else {
          this.setState({ showOtpMsg: true });
        }
      });
    } else {
      this.setState({ showMessage: false });
    }
  };

  ValidateOTP = async (otp: string) => {
    const MID = await AsyncStorage.getItem('MID');
    this.setState({ isLoading: true });
    try {
      const result = await ValidateOTP(MID || '', otp);

      if (result.strRturnRes) {
        this.setState({ showOtpMsg: false });
        this.SendSlip();
      } else {
        Keyboard.dismiss();
        this.setState({
          showOtpMsg: false,
          isLoading: false,
        });
      }
    } catch (error) {
      this.setState({
        showOtpMsg: false,
        isLoading: false,
      });
      // Use unified message system
      this.showMessageDialog('error', 'Server Connection error');
    } finally {
    }
  };
  async RedeemValidation() {
    try {
      const MID = await AsyncStorage.getItem('MID');
      const data: RedeemOtpType = {
        strMID: MID ? MID.replace(' ', '') : '',
        FirstName: this.state.memberData.memberName,
        Email: this.state.memberData.email,
        Phone: '94769390572',
      };

      const result = await RedeemValidateOtp(data);
      console.log('rrr', result);

      if (result.strReturn_Des === 'SUCCESS') {
        this.setState({ showOtpMsg: true, isLoading: false });
      }
    } catch (error) {
      console.error('Redeem Validation Error:', error);
      this.showMessageDialog('error', 'Failed to validate redeem');
    }
  }
  async SendSlip() {
    try {
      const MID = await AsyncStorage.getItem('MID');

      // Get transaction type based on screenType
      const getTransactionType = () => {
        switch (this.state.screenType) {
          case 1:
            return 'Chip Buying';
          case 2:
            return 'Online Transaction';
          case 3:
            return 'LKRc Withdrawal';
          default:
            return 'Transaction';
        }
      };

      // Format current datetime - iOS-safe version
      const getCurrentDateTime = () => {
        const now = new Date();

        // Use more iOS-compatible date formatting
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
      };

      // Validate required data before proceeding
      if (!this.state.transactionData) {
        throw new Error('Transaction data is missing');
      }

      if (!this.state.memberData) {
        throw new Error('Member data is missing');
      }

      // Safe data extraction with fallbacks
      const transactionId = this.generateTransactionId(
        this.state.transactionData?.GSerial || '',
      );

      const memberName = this.state.memberData.memberName || 'Unknown Member';
      const memberImage = this.state.memberData.profileImage || '';
      const memberEmail = this.state.memberData.email || '';

      // Safe amount calculation
      let formattedAmount = '0.00';
      try {
        const returnAmount = this.state.transactionData?.ReturnAmount;
        if (returnAmount !== null && returnAmount !== undefined) {
          formattedAmount = ThousandSeparator(returnAmount) + '.00';
        }
      } catch (amountError) {
        console.warn('Error formatting amount:', amountError);
        formattedAmount = '0.00';
      }

      const data = {
        transaction_id: transactionId,
        member_id: MID || '',
        member_name: memberName,
        member_image: memberImage,
        transaction_type: getTransactionType(),
        amount: formattedAmount,
        datetime: getCurrentDateTime(),
        email: memberEmail || 'rivindunavanjana2000@gmail.com',
      };

      // Add timeout to prevent hanging requests
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 30000); // 30 second timeout
      });
      console.log(
        '  const result = await Promise.race([SendEmailSlip(data), timeoutPromise]);',
      );

      const result = await Promise.race([SendEmailSlip(data), timeoutPromise]);
      console.log('send result', result);
      if (result) {
        console.log('send result', result);

        this.setState({ isLoading: false, SendURL: result.Url });

        this.showImagePreview();
      } else {
        this.setState({ isLoading: false });
        this.showMessageDialog(
          'error',
          'Failed to send transaction slip. Please try again.',
        );
      }
    } catch (error) {
      console.error('Error sending slip:', error);
      this.setState({ isLoading: false });

      // Handle different types of errors
      let errorMessage = 'Failed to send transaction slip';
      if (error instanceof Error) {
        if (error.message.includes('timeout')) {
          errorMessage =
            'Request timed out. Please check your connection and try again.';
        } else if (error.message.includes('Network')) {
          errorMessage = 'Network error. Please check your connection.';
        } else {
          errorMessage = error.message;
        }
      }

      this.showMessageDialog('error', errorMessage);
    }
  }

  handleLogin = () => {
    this.navigation.navigate('SignUp');
  };
  renderImagePreview = () => {
    return (
      <Modal
        visible={this.state.showImagePreview}
        animationType="slide"
        presentationStyle="fullScreen"
        backdropColor={'white'}
      >
        <SafeAreaView style={{ flex: 1 }}>
          {/* Loader above all modal content */}
          {this.state.isLoading ? (
            <Loader isShow={this.state.isLoading} />
          ) : null}
          <View style={previewStyles.container}>
            {/* Header */}
            <View style={previewStyles.header}>
              <TouchableOpacity
                style={previewStyles.closeButton}
                onPress={this.closeImagePreview}
              >
                <Text style={previewStyles.closeButtonText}>✕</Text>
              </TouchableOpacity>

              <Text style={previewStyles.headerTitle}>
                Premier Rewards Transaction Slip
              </Text>
              <View style={{ width: 40 }} />
            </View>

            {/* HTML Preview Content */}
            <View style={previewStyles.previewContainer}>
              {!this.state.memberData.isEmailVerified ? (
                <View>
                  <TouchableOpacity
                    style={previewStyles.EmailButton}
                    onPress={() => {
                      this.navigation.navigate('AccountSettingsScreen');
                    }}
                  >
                    <Text style={previewStyles.emailButtonText}>
                      Email not Verified
                    </Text>
                  </TouchableOpacity>
                  <Text style={previewStyles.emailButtonText}>
                    Click here to verify your email
                  </Text>
                </View>
              ) : null}
              {this.state.transactionData && (
                <TransactionSlipHTML
                  transactionData={this.state.transactionData}
                  screenType={this.state.screenType}
                  memberID={this.state.memberData.memberId}
                  memberImg={this.state.memberData.profileImage}
                  membername={this.state.memberData.memberName}
                  transactionId={this.generateTransactionId(
                    this.state.transactionData?.GSerial || '',
                  )}
                >
                  {htmlContent => (
                    <View style={previewStyles.webViewContainer}>
                      <WebView
                        ref={this.webViewRef}
                        source={{
                          html: `
                            <!DOCTYPE html>
                            <html>
                            <head>
                              <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
                              <meta charset="UTF-8">
                              <style>
                                body { 
                                  margin: 0; 
                                  padding: 20px; 
                                  font-family: 'Arial', sans-serif;
                                  background: #dedfd1;
                                  line-height: 1.4;
                                }
                                * {
                                  box-sizing: border-box;
                                }
                                img {
                                  max-width: 100%;
                                  height: auto;
                                }
                              </style>
                            </head>
                            <body>
                              ${htmlContent}
                            </body>
                            </html>
                          `,
                        }}
                        style={previewStyles.webView}
                        scalesPageToFit={false}
                        showsVerticalScrollIndicator={true}
                        showsHorizontalScrollIndicator={false}
                        onLoadEnd={() => {
                          console.log('WebView loaded');
                          this.setState({ webViewLoaded: true });
                        }}
                        onError={syntheticEvent => {
                          const { nativeEvent } = syntheticEvent;
                          console.error('WebView error:', nativeEvent);
                        }}
                        onHttpError={syntheticEvent => {
                          const { nativeEvent } = syntheticEvent;
                          console.error('WebView HTTP error:', nativeEvent);
                        }}
                        startInLoadingState={true}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        mixedContentMode="compatibility"
                      />
                    </View>
                  )}
                </TransactionSlipHTML>
              )}
            </View>

            {/* Simple Close Button */}
            <View style={previewStyles.actionContainer}>
              <TouchableOpacity
                style={previewStyles.closeActionButton}
                onPress={() => {
                  const { memberData, transactionData, screenType } =
                    this.state;
                  const memberId = memberData?.memberId || '';
                  const memberName = memberData?.memberName || '';
                  let transactionType = '';
                  switch (screenType) {
                    case 1:
                      transactionType = 'Chip Buying';
                      break;
                    case 2:
                      transactionType = 'Online Transaction';
                      break;
                    case 3:
                      transactionType = 'LKRc Withdrawal';
                      break;
                    default:
                      transactionType = 'Transaction';
                  }
                  const message = `*Premier Rewards Transaction Slip*\n*Member ID:* ${memberId}\n*Member Name:* ${memberName}\n*Transaction Type:* ${transactionType}\n*Slip URL:* ${this.state.SendURL}`;
                  const url = `https://wa.me/742495431?text=${encodeURIComponent(
                    message,
                  )}`;
                  Linking.openURL(url);
                  this.closeImagePreview();
                }}
              >
                <Text style={previewStyles.closeActionButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    );
  };
  render(): React.ReactNode {
    const quickAmounts =
      this.state.Accounts.length > 0
        ? this.getQuickAmounts(
            this.props.route.params?.AccountValue ||
              this.state.Accounts[0].AccountValue,
          )
        : [];

    const isButtonDisabled =
      !this.state.chipBuyingAmmount ||
      this.state.validationMessage !== '' ||
      this.state.isLoading;

    return (
      <View style={{ width: '100%', flex: 1, backgroundColor: '#f8fafc' }}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {/* Header */}
            <View style={enhancedStyles.header}>
              <Text style={enhancedStyles.headerTitle}>
                {this.getScreenTitle()}
              </Text>
              <Text style={enhancedStyles.headerSubtitle}>
                {this.state.screenType === 1
                  ? 'Purchase gaming chips'
                  : this.state.screenType === 2
                  ? 'Make online payment'
                  : 'Withdraw to your account'}
              </Text>
            </View>

            {/* Balance Card */}
            {this.state.Accounts.map((item, index) => (
              <View key={index} style={enhancedStyles.balanceCard}>
                <Text style={enhancedStyles.balanceLabel}>
                  Available Balance
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={enhancedStyles.balanceAmount}>
                    {ThousandSeparator(this.props.route.params?.AccountValue)}
                  </Text>
                  <Text style={enhancedStyles.balanceCurrency}> LKRc</Text>
                </View>
              </View>
            ))}

            {/* Amount Input */}
            <View style={enhancedStyles.inputSection}>
              <Text style={enhancedStyles.inputLabel}>Enter Amount</Text>

              <TextInput
                keyboardType="number-pad"
                value={this.state.chipBuyingAmmount}
                onChangeText={this.handleAmountChange}
                onFocus={() => this.setState({ inputFocused: true })}
                onBlur={() => this.setState({ inputFocused: false })}
                placeholder="0"
                placeholderTextColor="#cbd5e1"
                style={[
                  enhancedStyles.textInput,
                  this.state.screenType !== 1 && { opacity: 0.7 },
                ]}
              />
            </View>

            {/* Validation Message */}
            {this.state.validationMessage !== '' && (
              <View style={enhancedStyles.validationMessage}>
                <Text style={enhancedStyles.validationText}>
                  {this.state.validationMessage}
                </Text>
              </View>
            )}

            {/* Request Button */}
            <View style={enhancedStyles.buttonContainer}>
              <TouchableOpacity
                style={[
                  enhancedStyles.requestButton,
                  isButtonDisabled && enhancedStyles.requestButtonDisabled,
                ]}
                onPress={this.handleRequestPress}
                disabled={isButtonDisabled}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    enhancedStyles.requestButtonText,
                    isButtonDisabled &&
                      enhancedStyles.requestButtonTextDisabled,
                  ]}
                >
                  {this.state.isLoading ? 'Processing...' : 'REQUEST'}
                </Text>
              </TouchableOpacity>
            </View>

            <QRMassageBox
              visible={this.state.showQRBox}
              Amount={Number(this.state.QRMessage)}
              onButtonCancel={() => {
                this.setState({ showQRBox: false });
                this.navigation.goBack();
              }}
              QRValue={this.state.QRValue}
            />

            {/* OtpMsg */}
            {this.state.showOtpMsg ? (
              <OtpMsg
                msg="We have sent you OTP number to your email, Enter the OTP you have received to Verify your email."
                onPressCancel={() => {
                  this.setState({ showOtpMsg: false, isLoading: false });
                }}
                onReturnOtp={(otp: string): void => {
                  if (otp !== '') {
                    this.ValidateOTP(otp);
                  }
                }}
                onResendOtp={(): void => {
                  this.RedeemValidation();
                }}
                onPressDone={function (otp: string): void {}}
                visible={this.state.showOtpMsg}
              />
            ) : null}

            {/* Image Preview Modal */}
            {this.renderImagePreview()}
          </ScrollView>
        </TouchableWithoutFeedback>

        {/* Loading Overlay - This should be BEFORE MessageBox */}
        {this.state.isLoading && !this.state.showImagePreview && (
          <Loader isShow={this.state.isLoading} />
        )}

        {this.state.showMessage && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 9999,
              elevation: 9999, // For Android
            }}
          >
            <MessageBox
              visible={this.state.showMessage}
              message={this.state.messageText}
              type={this.state.messageType}
              onPress={this.handleMessagePress}
            />
          </View>
        )}
      </View>
    );
  }
}

const previewStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorFour,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: ColorFour,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ColorFirst,
    justifyContent: 'center',
    alignItems: 'center',
  },
  EmailButton: {
    width: 150,
    height: 20,
    borderRadius: 5,
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  emailButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white',
  },
  headerTitle: {
    marginLeft: 5,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: MainFont,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  webViewContainer: {
    flex: 1,
    margin: 10,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: ColorFour,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  webView: {
    flex: 1,
  },
  actionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: ColorFour,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  closeActionButton: {
    backgroundColor: ColorFirst,
    borderWidth: 1,
    borderColor: 'white',
    width: '50%',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeActionButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

const enhancedStyles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: MainFont,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 4,
  },
  balanceCard: {
    margin: 20,
    marginTop: 30,
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 8,
    letterSpacing: 0.5,
    fontFamily: MainFont,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
    letterSpacing: -1,
    fontFamily: MainFont,
  },
  balanceCurrency: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: '600',
  },
  inputSection: {
    flex: 1,
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
    marginLeft: 4,
    fontFamily: MainFont,
  },
  inputContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    paddingHorizontal: 20,
    paddingVertical: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    justifyContent: 'center',
    flex: 1,
  },
  inputContainerFocused: {
    shadowOpacity: 0.2,
  },
  textInput: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
    padding: 0,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 16,
    borderColor: 'black',
  },
  inputHint: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 8,
  },
  buttonContainer: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 40,
    marginBottom: 30,
  },
  requestButton: {
    backgroundColor: ColorFirst,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    shadowColor: ColorFirst,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  requestButtonDisabled: {
    backgroundColor: '#e2e8f0',
    shadowOpacity: 0.1,
  },
  requestButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    letterSpacing: 0.5,
    fontFamily: MainFont,
  },
  requestButtonTextDisabled: {
    color: '#94a3b8',
  },
  quickAmountContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  quickAmountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 12,
    marginLeft: 4,
  },
  quickAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  quickAmountButtonActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  quickAmountButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
  quickAmountButtonTextActive: {
    color: '#3b82f6',
  },
  validationMessage: {
    marginTop: 12,
    paddingHorizontal: 20,
  },
  validationText: {
    fontSize: 14,
    color: '#ef4444',
    textAlign: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  featureCard: {
    margin: 20,
    marginTop: 10,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingSpinner: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
});

export default React.memo(ChipBuyingScreen);
