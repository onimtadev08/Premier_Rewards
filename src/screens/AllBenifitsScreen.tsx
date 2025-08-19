import React, { Component } from 'react';
import {
  Platform,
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
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';
import { MainFont } from '../data/data.tsx';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Enhanced Color Palette
const COLORS = {
  white: '#FFFFFF',
  black: '#000000',
  bronze: '#8b7e64',
  lightGray: '#dedfd1',
  darkGray: '#666666',
  softGray: '#f8f9fa',
};

interface myStates {
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  Benefits: Benefit[];
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
}

interface myProps {
  navigation: any;
  route: any;
}

interface Benefit {
  Name: string;
  classic: boolean;
  silver: boolean;
  gold: boolean;
  platinum: boolean;
  diamond: boolean;
  infinite: boolean;
}

const TIERS = [
  { key: 'classic', name: 'Classic', multiplier: '1x', color: COLORS.darkGray },
  { key: 'silver', name: 'Silver', multiplier: '1x', color: COLORS.darkGray },
  { key: 'gold', name: 'Gold', multiplier: '1.2x', color: COLORS.bronze },
  {
    key: 'platinum',
    name: 'Platinum',
    multiplier: '1.3x',
    color: COLORS.bronze,
  },
  { key: 'diamond', name: 'Diamond', multiplier: '1.4x', color: COLORS.bronze },
  {
    key: 'infinite',
    name: 'Infinity',
    multiplier: '1.5x',
    color: COLORS.bronze,
  },
];

class ModernBenefitsScreen extends Component<myProps, myStates> {
  backHandler: any;

  constructor(props: any) {
    super(props);
    this.state = {
      isLoading: true,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      fadeAnim: new Animated.Value(0),
      slideAnim: new Animated.Value(50),
      Benefits: [
        {
          Name: 'Free Airport Pickup & Drop Service',
          classic: true,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Zero Commission on Card Withdrawals',
          classic: true,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Complimentary WiFi & Internet Access',
          classic: true,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Super Millionaire Draw Entry',
          classic: true,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Premium Drinks at Gaming Tables',
          classic: true,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Luxury Hotel Transportation Service',
          classic: false,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Exclusive Birthday Celebration Offers',
          classic: false,
          silver: true,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Bonus Promotional Entries',
          classic: false,
          silver: false,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Gourmet Restaurant Dining Experience',
          classic: false,
          silver: false,
          gold: true,
          platinum: true,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Executive VIP Transportation',
          classic: false,
          silver: false,
          gold: false,
          platinum: false,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Premium Table Reservations',
          classic: false,
          silver: false,
          gold: false,
          platinum: false,
          diamond: true,
          infinite: true,
        },
        {
          Name: 'Exclusive VIP Service Access',
          classic: false,
          silver: false,
          gold: false,
          platinum: false,
          diamond: false,
          infinite: true,
        },
        {
          Name: 'Private Luxury Limousine Service',
          classic: false,
          silver: false,
          gold: false,
          platinum: false,
          diamond: false,
          infinite: true,
        },
        {
          Name: 'Premium Airport Limousine Transfer',
          classic: false,
          silver: false,
          gold: false,
          platinum: false,
          diamond: false,
          infinite: true,
        },
      ],
    };
  }

  componentDidMount() {
    StatusBar.setBarStyle('dark-content');
    StatusBar.setBackgroundColor(COLORS.white);

    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );

    // Staggered animations
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(this.state.fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(this.state.slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();

      this.setState({ isLoading: false });
    }, 500);
  }

  componentWillUnmount() {
    this.backHandler?.remove();
  }

  handleBackPress = () => {
    return true;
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

  renderBenefitItem = (benefit: Benefit, index: number) => {
    return (
      <Animated.View
        key={index}
        style={[
          styles.benefitItem,
          {
            opacity: this.state.fadeAnim,
            transform: [{ translateY: this.state.slideAnim }],
          },
        ]}
      >
        <View style={styles.benefitNameContainer}>
          <Text style={styles.benefitName}>{benefit.Name}</Text>
        </View>

        <View style={styles.tierIndicators}>
          {TIERS.map((tier, tierIndex) => {
            const hasAccess = benefit[tier.key as keyof Benefit] as boolean;
            return (
              <View key={tier.key} style={styles.tierIndicator}>
                <View
                  style={[
                    styles.accessCircle,
                    {
                      backgroundColor: hasAccess
                        ? tier.color
                        : COLORS.lightGray,
                      borderColor: hasAccess ? tier.color : COLORS.lightGray,
                    },
                  ]}
                >
                  {hasAccess && <Text style={styles.checkIcon}>✓</Text>}
                </View>
              </View>
            );
          })}
        </View>
      </Animated.View>
    );
  };

  render(): React.ReactNode {
    if (this.state.isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingContent}>
            <View style={styles.loadingSpinner} />
            <Text style={styles.loadingText}>Loading Benefits...</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        {/* Modern Header */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: this.state.fadeAnim,
              transform: [{ translateY: this.state.slideAnim }],
            },
          ]}
        >
          <Text style={styles.mainTitle}>Membership Benefits</Text>
          <Text style={styles.subtitle}>
            Exclusive privileges across all tiers
          </Text>

          {/* Decorative line */}
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            colors={[COLORS.white, COLORS.bronze, COLORS.white]}
            style={styles.decorativeLine}
          />
        </Animated.View>

        {/* Tier Headers */}
        <Animated.View
          style={[
            styles.tierHeader,
            {
              opacity: this.state.fadeAnim,
              transform: [{ translateY: this.state.slideAnim }],
            },
          ]}
        >
          <View style={styles.benefitsLabel}>
            <Text style={styles.benefitsLabelText}>BENEFITS</Text>
          </View>

          <View style={styles.tierColumns}>
            {TIERS.map((tier, index) => (
              <View key={tier.key} style={styles.tierColumn}>
                <Text style={[styles.tierName, { color: tier.color }]}>
                  {tier.name.toUpperCase()}
                </Text>
                <View
                  style={[styles.multiplierBadge, { borderColor: tier.color }]}
                >
                  <Text style={[styles.multiplierText, { color: tier.color }]}>
                    {tier.multiplier}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Benefits List */}
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {this.state.Benefits.map((benefit, index) =>
            this.renderBenefitItem(benefit, index),
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingSpinner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 4,
    borderColor: COLORS.lightGray,
    borderTopColor: COLORS.bronze,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.bronze,
    fontWeight: '500',
    fontFamily: MainFont,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    paddingHorizontal: 24,
    backgroundColor: COLORS.white,
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
    fontFamily: MainFont,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.bronze,
    textAlign: 'center',
    fontWeight: '400',
    marginBottom: 20,
    fontFamily: MainFont,
  },
  decorativeLine: {
    height: 2,
    width: '100%',
    alignSelf: 'center',
  },
  tierHeader: {
    flexDirection: 'row',
    paddingVertical: 20,
    paddingHorizontal: 24,
    backgroundColor: COLORS.softGray,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.lightGray,
  },
  benefitsLabel: {
    flex: 1,
    justifyContent: 'center',
  },
  benefitsLabelText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.black,
    letterSpacing: 1.2,
    fontFamily: MainFont,
  },
  tierColumns: {
    flex: 2,
    flexDirection: 'row',
  },
  tierColumn: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tierName: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
    fontFamily: MainFont,
  },
  multiplierBadge: {
    borderWidth: 1.5,
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: COLORS.white,
  },
  multiplierText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  benefitNameContainer: {
    flex: 1,
    paddingRight: 16,
  },
  benefitName: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: '400',
    lineHeight: 22,
    fontFamily: MainFont,
  },
  tierIndicators: {
    flex: 2,
    flexDirection: 'row',
  },
  tierIndicator: {
    flex: 1,
    alignItems: 'center',
  },
  accessCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
  },
  checkIcon: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default React.memo(ModernBenefitsScreen);
