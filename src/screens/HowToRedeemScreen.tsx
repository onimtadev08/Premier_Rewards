/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  Animated,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

import { ColorFirst, MainFont } from '../data/data.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  showApiSuccsess: boolean;
  showApiSuccsessMsg: string;
  page_title: string;
  page_description: any[];
  banner_img: string;
  Partners: Partner[];
  ShoppingCredit: string;
  expandedStep: number | null;
}

interface myProps {
  navigation: any;
  route: any;
  Page: number;
}

interface Partner {
  hp: string;
  Des: string;
  URL: string;
}

class HowToRedeemScreen extends Component<myProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;
  fadeAnims: Animated.Value[];
  slideAnims: Animated.Value[];

  constructor(props: any) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();

    // Initialize animations for each step
    this.fadeAnims = Array.from({ length: 5 }, () => new Animated.Value(0));
    this.slideAnims = Array.from({ length: 5 }, () => new Animated.Value(50));

    this.state = {
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      page_title: '',
      page_description: [],
      banner_img: '',
      Partners: [],
      ShoppingCredit: '0.0',
      expandedStep: null,
    };
  }

  componentWillUnmount() {
    this.backHandler.remove();
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;

    // Animate steps in sequence
    this.animateStepsIn();
  }

  animateStepsIn = () => {
    const animations = this.fadeAnims.map((fadeAnim, index) => {
      return Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          delay: index * 200,
          useNativeDriver: true,
        }),
        Animated.timing(this.slideAnims[index], {
          toValue: 0,
          duration: 600,
          delay: index * 200,
          useNativeDriver: true,
        }),
      ]);
    });

    Animated.sequence(animations).start();
  };

  handleBackPress = () => {
    return true;
  };

  toggleStepExpansion = (stepIndex: number) => {
    this.setState(prevState => ({
      expandedStep: prevState.expandedStep === stepIndex ? null : stepIndex,
    }));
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

  renderStep = (
    stepNumber: number,
    title: string,
    description: string,
    iconName: string,
    iconType: string,
    index: number,
  ) => {
    const isExpanded = this.state.expandedStep === index;

    return (
      <Animated.View
        key={index}
        style={[
          styles.stepContainer,
          {
            opacity: this.fadeAnims[index],
            transform: [{ translateY: this.slideAnims[index] }],
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.stepCard, isExpanded && styles.stepCardExpanded]}
          onPress={() => this.toggleStepExpansion(index)}
          activeOpacity={0.8}
        >
          {/* Step Header */}
          <View style={styles.stepHeader}>
            <View style={styles.stepIconContainer}>
              <View style={styles.stepIconGradient}>
                <FontAwesome6
                  name="circle-check"
                  size={22}
                  color="#FFFFFF"
                  iconStyle="solid"
                />
              </View>
            </View>

            <View style={styles.stepHeaderContent}>
              <Text style={styles.stepNumber}>
                Step {stepNumber.toString().padStart(2, '0')}
              </Text>
              <Text style={styles.stepTitle}>{title}</Text>
            </View>

            <View style={styles.expandIcon}>
              <FontAwesome6
                name="chevron-right"
                size={16}
                iconStyle="solid"
                color={ColorFirst}
                style={[
                  styles.expandIconFA,
                  { transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] },
                ]}
              />
            </View>
          </View>

          {/* Step Content */}
          {isExpanded && (
            <Animated.View style={styles.stepContent}>
              <View style={styles.stepDivider} />
              <Text style={styles.stepDescription}>{description}</Text>
            </Animated.View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  render(): React.ReactNode {
    const steps = [
      {
        title: 'Choose Your Partner',
        description:
          'Select the preferred Partner you want to redeem your voucher at from our list of available merchants.',
        iconName: 'shop',
        iconType: 'solid',
      },
      {
        title: 'Present Your Voucher',
        description:
          'Present your Ballys voucher at time of payment by showing the voucher and number appearing on your mobile device.',
        iconName: 'mobile',
        iconType: 'solid',
      },
      {
        title: 'Specify Amount',
        description:
          'Indicate the number and value of the voucher you want to pay with to the merchant.',
        iconName: 'dollar-sign',
        iconType: 'solid',
      },
      {
        title: 'Transaction Complete',
        description:
          'You will receive a message to your app indicating a successful transaction has been processed.',
        iconName: 'check-circle',
        iconType: 'solid',
      },
      {
        title: 'Voucher Updated',
        description:
          'The transaction voucher will be automatically deleted from your Voucher wallet after successful redemption.',
        iconName: 'sync',
        iconType: 'solid',
      },
    ];

    return (
      <View style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Header Section */}

        {/* Steps Section */}
        <ScrollView
          ref={this.scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={true}
        >
          <View style={styles.stepsContainer}>
            {steps.map((step, index) =>
              this.renderStep(
                index + 1,
                step.title,
                step.description,
                step.iconName,
                step.iconType,
                index,
              ),
            )}
          </View>
        </ScrollView>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
        {this.state.isLoading ? <Loader isShow={this.state.isLoading} /> : null}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: StatusBar.currentHeight || 44,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    color: ColorFirst,
    fontSize: 28,
    fontWeight: '800',
    fontFamily: MainFont,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: ColorFirst,
    fontSize: 24,
    fontWeight: '600',
    fontFamily: MainFont,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.8,
  },
  headerDivider: {
    marginTop: 20,
    width: '80%',
    alignItems: 'center',
  },
  headerGradientLine: {
    width: '100%',
    height: 3,
    borderRadius: 1.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  stepsContainer: {
    paddingHorizontal: 20,
    paddingTop: 40,
    justifyContent: 'center',

    flex: 1,
    width: '100%',
  },
  stepContainer: {
    marginBottom: 16,
  },
  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  stepCardExpanded: {
    shadowOpacity: 0.15,
    elevation: 6,
    borderColor: ColorFirst,
    borderWidth: 1,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepIconContainer: {
    marginRight: 16,
  },
  stepIconGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ColorFirst,
  },
  stepIcon: {
    fontSize: 24,
  },
  stepHeaderContent: {
    flex: 1,
  },
  stepNumber: {
    color: ColorFirst,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: MainFont,
    marginBottom: 2,
  },
  stepTitle: {
    color: '#1A1A1A',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: MainFont,
    lineHeight: 24,
  },
  expandIcon: {
    padding: 8,
  },
  expandIconFA: {
    opacity: 0.7,
  },
  stepContent: {
    marginTop: 16,
  },
  stepDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginBottom: 16,
  },
  stepDescription: {
    color: '#4A4A4A',
    fontSize: 16,
    fontFamily: MainFont,
    lineHeight: 24,
    textAlign: 'left',
  },
  tipContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  tipCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  tipTitle: {
    color: '#1976D2',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: MainFont,
    marginTop: 8,
    marginBottom: 8,
  },
  tipText: {
    color: '#424242',
    fontSize: 14,
    fontFamily: MainFont,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default HowToRedeemScreen;
