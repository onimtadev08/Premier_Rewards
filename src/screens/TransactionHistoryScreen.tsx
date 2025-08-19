import React, { Component } from 'react';
import {
  FlatList,
  Text,
  Keyboard,
  BackHandler,
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';

import moment from 'moment';
import { ThousandSeparator } from '../utilitis/utilities.ts';
import { getTransactionHistory } from '../api/Api.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  History: any[];
  refreshing: boolean;
  scrollY: Animated.Value;
  selectedFilter: 'all' | 'rewards' | 'coins' | 'rupees';
}

interface myProps {
  navigation: any;
  router: any;
}

class TransactionHistoryScreen extends Component<myProps, myStates> {
  navigation: any;
  backHandler: any;
  itemAnimations: { [key: string]: Animated.Value } = {};

  constructor(props: any) {
    super(props);
    this.state = {
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      History: [],
      refreshing: false,
      scrollY: new Animated.Value(0),
      selectedFilter: 'all',
    };
  }

  componentWillUnmount() {
    this.backHandler?.remove();
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    this.getTransactionHistory();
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

  onRefresh = () => {
    this.setState({ refreshing: true });
    this.getTransactionHistory().finally(() => {
      this.setState({ refreshing: false });
    });
  };

  async getTransactionHistory() {
    this.setState({ isLoading: !this.state.refreshing });
    try {
      const MID = (await AsyncStorage.getItem('MID')) as string;
      const result: any = await getTransactionHistory(MID);
      if (result.strRturnRes) {
        this.setState({
          isLoading: false,
          History: result.History,
        });
        this.animateItemsIn();
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Please try again',
        });
      }
    } catch (error) {
      this.setState({
        isLoading: false,
        showMessage: true,
        messageType: 'error',
        messageText: 'Server Connection error',
      });
    }
  }

  animateItemsIn = () => {
    this.state.History.forEach((_, index) => {
      if (!this.itemAnimations[index]) {
        this.itemAnimations[index] = new Animated.Value(0);
      }
      Animated.timing(this.itemAnimations[index], {
        toValue: 1,
        duration: 600,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    });
  };

  getFilteredHistory = () => {
    const { History, selectedFilter } = this.state;
    if (selectedFilter === 'all') return History;

    return History.filter(item => {
      switch (selectedFilter) {
        case 'rewards':
          return item.RedeemAmount > 0;
        case 'coins':
          return item.NonCash > 0;
        case 'rupees':
          return item.ShopCredit > 0;
        default:
          return true;
      }
    });
  };

  getTransactionIcon = (transType: string) => {
    switch (transType?.toLowerCase()) {
      case 'redeem':
        return '💰';
      case 'earn':
        return '🎯';
      case 'bonus':
        return '🎁';
      default:
        return '💳';
    }
  };

  getTransactionColor = (transType: string) => {
    switch (transType?.toLowerCase()) {
      case 'redeem':
        return '#FF6B6B';
      case 'earn':
        return '#4ECDC4';
      case 'bonus':
        return '#45B7D1';
      default:
        return ColorFirst;
    }
  };

  renderFilterButton = (filter: string, label: string) => {
    const isSelected = this.state.selectedFilter === filter;
    return (
      <TouchableOpacity
        style={[styles.filterButton, isSelected && styles.filterButtonActive]}
        onPress={() => this.setState({ selectedFilter: filter as any })}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.filterButtonText,
            isSelected && styles.filterButtonTextActive,
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  renderHeader = () => {
    const headerOpacity = this.state.scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: [1, 0.9],
      extrapolate: 'clamp',
    });

    const headerTranslateY = this.state.scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: [0, -10],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Transaction History</Text>
          <Text style={styles.headerSubtitle}>
            {this.getFilteredHistory().length} transactions
          </Text>
        </View>

        <View style={styles.filterContainer}>
          {this.renderFilterButton('all', 'All')}
          {this.renderFilterButton('rewards', 'Rewards')}
          {this.renderFilterButton('coins', 'Coins')}
          {this.renderFilterButton('rupees', 'Rupees')}
        </View>
      </Animated.View>
    );
  };

  renderItem = ({ item, index }: { item: any; index: number }) => {
    if (!this.itemAnimations[index]) {
      this.itemAnimations[index] = new Animated.Value(0);
    }

    const animatedStyle = {
      opacity: this.itemAnimations[index],
      transform: [
        {
          translateY: this.itemAnimations[index].interpolate({
            inputRange: [0, 1],
            outputRange: [50, 0],
          }),
        },
        {
          scale: this.itemAnimations[index].interpolate({
            inputRange: [0, 1],
            outputRange: [0.9, 1],
          }),
        },
      ],
    };

    const transactionColor = this.getTransactionColor(item.TransType);
    const transactionIcon = this.getTransactionIcon(item.TransType);

    return (
      <Animated.View style={[styles.itemContainer, animatedStyle]}>
        <TouchableOpacity
          style={styles.transactionCard}
          activeOpacity={0.95}
          onPress={() => {
            // Handle item press - could navigate to details
          }}
        >
          {/* Header with date and transaction type */}
          <View style={styles.cardHeader}>
            <View style={styles.dateContainer}>
              <Text style={styles.dateText}>
                {moment(item.RedeemDate).format('DD')}
              </Text>
              <Text style={styles.monthText}>
                {moment(item.RedeemDate).format('MMM')}
              </Text>
            </View>

            <View style={styles.transactionInfo}>
              <View style={styles.transactionTypeContainer}>
                <Text style={styles.transactionIcon}>{transactionIcon}</Text>
                <View
                  style={[
                    styles.transactionTypeBadge,
                    { backgroundColor: transactionColor },
                  ]}
                >
                  <Text style={styles.transactionTypeText}>
                    {item.TransType}
                  </Text>
                </View>
              </View>
              <Text style={styles.transactionTime}>
                {moment(item.RedeemDate).format('hh:mm A')}
              </Text>
            </View>
          </View>

          {/* Transaction Details */}
          <View style={styles.cardBody}>
            {item.RedeemAmount > 0 && (
              <View style={styles.amountRow}>
                <View style={styles.amountLabel}>
                  <View
                    style={[styles.amountDot, { backgroundColor: '#FF6B6B' }]}
                  />
                  <Text style={styles.amountLabelText}>Rewards Redeemed</Text>
                </View>
                <Text style={[styles.amountValue, { color: '#FF6B6B' }]}>
                  {ThousandSeparator(item.RedeemAmount)}
                </Text>
              </View>
            )}

            <View style={styles.balanceContainer}>
              <View style={styles.balanceRow}>
                <View style={styles.amountLabel}>
                  <View
                    style={[styles.amountDot, { backgroundColor: '#4ECDC4' }]}
                  />
                  <Text style={styles.balanceLabelText}>Bally's Coins</Text>
                </View>
                <Text style={styles.balanceValue}>
                  {ThousandSeparator(item.NonCash)}
                </Text>
              </View>

              <View style={styles.balanceRow}>
                <View style={styles.amountLabel}>
                  <View
                    style={[styles.amountDot, { backgroundColor: '#45B7D1' }]}
                  />
                  <Text style={styles.balanceLabelText}>Sri Lankan Rupees</Text>
                </View>
                <Text style={styles.balanceValue}>
                  {ThousandSeparator(item.ShopCredit)}
                </Text>
              </View>
            </View>
          </View>

          {/* Card Footer - Visual Enhancement */}
          <View style={styles.cardFooter}>
            <View
              style={[
                styles.cardFooterLine,
                { backgroundColor: transactionColor },
              ]}
            />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>📊</Text>
      <Text style={styles.emptyStateTitle}>No Transactions Found</Text>
      <Text style={styles.emptyStateSubtitle}>
        Your transaction history will appear here
      </Text>
      <TouchableOpacity
        style={styles.emptyStateButton}
        onPress={this.onRefresh}
      >
        <Text style={styles.emptyStateButtonText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );

  render(): React.ReactNode {
    const filteredHistory = this.getFilteredHistory();

    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />

        {this.renderHeader()}

        <FlatList
          data={filteredHistory}
          renderItem={this.renderItem}
          keyExtractor={(item, index) => `transaction_${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={this.onRefresh}
              tintColor={ColorFirst}
              colors={[ColorFirst]}
            />
          }
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: this.state.scrollY } } }],
            { useNativeDriver: false },
          )}
          scrollEventThrottle={16}
          ListEmptyComponent={
            !this.state.isLoading ? this.renderEmptyState : null
          }
        />

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />

        {this.state.isLoading && <Loader isShow={this.state.isLoading} />}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFB',
  },
  header: {
    backgroundColor: 'white',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1D29',
    fontFamily: MainFont,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: MainFont,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterButtonActive: {
    backgroundColor: ColorFirst,
    borderColor: ColorFirst,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    fontFamily: MainFont,
  },
  filterButtonTextActive: {
    color: 'white',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  itemContainer: {
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateContainer: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 50,
  },
  dateText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1D29',
    fontFamily: MainFont,
  },
  monthText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    fontFamily: MainFont,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  transactionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  transactionTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  transactionTypeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    fontFamily: MainFont,
  },
  transactionTime: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: MainFont,
  },
  cardBody: {
    gap: 12,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
  },
  amountLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  amountLabelText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    fontFamily: MainFont,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: MainFont,
  },
  balanceContainer: {
    gap: 8,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  balanceLabelText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    fontFamily: MainFont,
  },
  balanceValue: {
    fontSize: 14,
    color: '#1A1D29',
    fontWeight: '600',
    fontFamily: MainFont,
  },
  cardFooter: {
    marginTop: 16,
    alignItems: 'center',
  },
  cardFooterLine: {
    width: 40,
    height: 3,
    borderRadius: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1D29',
    marginBottom: 8,
    fontFamily: MainFont,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    fontFamily: MainFont,
  },
  emptyStateButton: {
    backgroundColor: ColorFirst,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: MainFont,
  },
});

export default React.memo(TransactionHistoryScreen);
