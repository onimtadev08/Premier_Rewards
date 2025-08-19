/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Text,
  Animated,
  StatusBar,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';

import { ColorFour, MainFont } from '../data/data.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  showApiSuccsess: boolean;
  showApiSuccsessMsg: string;
  FloorGames: game[];
  VipGames: game[];
  scrollY: Animated.Value;
  expandedSection: 'floor' | 'vip' | 'both';
}

interface myProps {
  navigation: any;
  route: any;
  Page: number;
}

interface game {
  Name: string;
  MinBet: string;
  MaxBet: string;
  isHighStakes?: boolean;
}

class TableLimitsScreen extends Component<myProps, myStates> {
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
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      scrollY: new Animated.Value(0),
      expandedSection: 'both',
      FloorGames: [
        {
          Name: 'Classic Baccarat',
          MinBet: '1,000',
          MaxBet: '10,000,000',
        },
        {
          Name: 'Premium Baccarat',
          MinBet: '1,000',
          MaxBet: '20,000,000',
          isHighStakes: true,
        },
        {
          Name: 'Elite Baccarat',
          MinBet: '1,000',
          MaxBet: '30,000,000',
          isHighStakes: true,
        },
        {
          Name: 'Standard Blackjack',
          MinBet: '500',
          MaxBet: '5,000,000',
        },
        {
          Name: 'High Roller Roulette',
          MinBet: '2,000',
          MaxBet: '15,000,000',
          isHighStakes: true,
        },
        {
          Name: 'Poker Tournament',
          MinBet: '1,500',
          MaxBet: '8,000,000',
        },
      ],
      VipGames: [
        {
          Name: 'VIP Baccarat Salon',
          MinBet: '10,000',
          MaxBet: '50,000,000',
          isHighStakes: true,
        },
        {
          Name: 'Private Blackjack',
          MinBet: '5,000',
          MaxBet: '25,000,000',
          isHighStakes: true,
        },
        {
          Name: 'Exclusive Roulette',
          MinBet: '8,000',
          MaxBet: '40,000,000',
          isHighStakes: true,
        },
      ],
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

  toggleSection = (section: 'floor' | 'vip') => {
    const { expandedSection } = this.state;
    if (expandedSection === section) {
      this.setState({ expandedSection: 'both' });
    } else if (expandedSection === 'both') {
      this.setState({ expandedSection: section === 'floor' ? 'vip' : 'floor' });
    } else {
      this.setState({ expandedSection: 'both' });
    }
  };

  formatCurrency = (amount: string): string => {
    return `₨ ${amount}`;
  };

  renderGameCard = (item: game, index: number) => {
    const isHighStakes = item.isHighStakes;

    return (
      <Animated.View
        key={`${item.Name}-${index}`}
        style={[
          styles.gameCard,
          isHighStakes && styles.highStakesCard,
          {
            transform: [
              {
                scale: this.state.scrollY.interpolate({
                  inputRange: [-50, 0, 50 * index, 50 * (index + 2)],
                  outputRange: [1, 1, 1, 0.95],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.cardContent}>
          <View style={styles.gameNameContainer}>
            <Text
              style={[styles.gameName, isHighStakes && styles.highStakesText]}
            >
              {item.Name}
            </Text>
            {isHighStakes && (
              <View style={styles.highStakesBadge}>
                <Text style={styles.badgeText}>HIGH STAKES</Text>
              </View>
            )}
          </View>

          <View style={styles.bettingInfo}>
            <View style={styles.betContainer}>
              <Text style={styles.betLabel}>MIN BET</Text>
              <Text style={[styles.betAmount, styles.minBet]}>
                {this.formatCurrency(item.MinBet)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.betContainer}>
              <Text style={styles.betLabel}>MAX BET</Text>
              <Text style={[styles.betAmount, styles.maxBet]}>
                {this.formatCurrency(item.MaxBet)}
              </Text>
            </View>
          </View>
        </View>

        {isHighStakes && <View style={styles.cardGradientOverlay} />}
      </Animated.View>
    );
  };

  renderSection = (
    title: string,
    games: game[],
    sectionType: 'floor' | 'vip',
  ) => {
    const { expandedSection } = this.state;
    const isExpanded =
      expandedSection === 'both' || expandedSection === sectionType;
    const isVip = sectionType === 'vip';

    return (
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={[styles.sectionHeader, isVip && styles.vipSectionHeader]}
          onPress={() => this.toggleSection(sectionType)}
          activeOpacity={0.8}
        >
          <View
            style={[
              styles.sectionHeaderGradient,
              isVip && styles.vipSectionHeaderGradient,
            ]}
          >
            <Text
              style={[styles.sectionTitle, isVip && styles.vipSectionTitle]}
            >
              {title}
            </Text>
            <View
              style={[
                styles.sectionIconContainer,
                isVip && styles.vipSectionIconContainer,
              ]}
            >
              <Text
                style={[styles.sectionIcon, isVip && styles.vipSectionIcon]}
              >
                {isExpanded ? '▼' : '▶'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <Animated.View style={styles.gamesContainer}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>Game</Text>
              <Text style={styles.tableHeaderText}>Betting Range</Text>
            </View>

            {games.map((game, index) => this.renderGameCard(game, index))}
          </Animated.View>
        )}
      </View>
    );
  };

  render(): React.ReactNode {
    const headerOpacity = this.state.scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: [1, 0.8],
      extrapolate: 'clamp',
    });

    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="white"
          translucent
        />

        <View style={styles.container}>
          <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
            <View style={styles.headerGradient}>
              <Text style={styles.headerTitle}>TABLE LIMITS</Text>
              <Text style={styles.headerSubtitle}>Gaming Floor & VIP Area</Text>
            </View>
          </Animated.View>

          <Animated.ScrollView
            ref={this.scrollRef}
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: this.state.scrollY } } }],
              { useNativeDriver: false },
            )}
            scrollEventThrottle={16}
          >
            <View style={styles.content}>
              {this.renderSection(
                'GAMING FLOOR',
                this.state.FloorGames,
                'floor',
              )}
              {this.renderSection('VIP AREA', this.state.VipGames, 'vip')}

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  All amounts are in Sri Lankan Rupees (LKR)
                </Text>
                <Text style={styles.footerSubtext}>
                  Terms and conditions apply
                </Text>
              </View>
            </View>
          </Animated.ScrollView>
        </View>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />

        {this.state.isLoading && <Loader isShow={this.state.isLoading} />}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 20 : StatusBar.currentHeight,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: 'white',
  },
  headerGradient: {
    backgroundColor: '#8b7e64',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: MainFont,
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#dedfd1',
    marginTop: 5,
    fontFamily: MainFont,
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'white',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    backgroundColor: 'white',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionHeader: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  vipSectionHeader: {
    borderRadius: 15,
  },
  sectionHeaderGradient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#dedfd1',
  },
  vipSectionHeaderGradient: {
    backgroundColor: ColorFour,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: MainFont,
    letterSpacing: 1.5,
  },
  vipSectionTitle: {
    fontSize: 22,
    color: 'black',
    fontFamily: MainFont,
  },
  sectionIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vipSectionIconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  sectionIcon: {
    fontSize: 14,
    color: 'black',
    fontWeight: 'bold',
  },
  vipSectionIcon: {
    color: 'black',
  },
  gamesContainer: {
    marginTop: 15,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#8b7e64',
    borderRadius: 8,
    marginBottom: 10,
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    fontFamily: MainFont,
  },
  gameCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#dedfd1',
  },
  highStakesCard: {
    backgroundColor: '#dedfd1',
    borderWidth: 2,
    borderColor: '#8b7e64',
  },
  cardContent: {
    padding: 20,
  },
  gameNameContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  gameName: {
    fontSize: 18,
    fontWeight: '700',
    color: 'black',
    fontFamily: MainFont,
    flex: 1,
  },
  highStakesText: {
    color: 'black',
  },
  highStakesBadge: {
    backgroundColor: '#8b7e64',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 0.5,
  },
  bettingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  betContainer: {
    flex: 1,
    alignItems: 'center',
  },
  betLabel: {
    fontSize: 12,
    color: '#8b7e64',
    marginBottom: 5,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  betAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: MainFont,
    color: 'black',
  },
  minBet: {
    color: 'black',
  },
  maxBet: {
    color: 'black',
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: '#8b7e64',
    marginHorizontal: 20,
  },
  cardGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(139, 126, 100, 0.1)',
    borderRadius: 15,
  },
  footer: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#dedfd1',
    borderRadius: 12,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: 'black',
    fontFamily: MainFont,
    textAlign: 'center',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#8b7e64',
    marginTop: 5,
  },
});

export default TableLimitsScreen;
