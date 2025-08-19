/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  Animated,
} from 'react-native';
import { MyWalletScreenProps } from '../Components/Navigation';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ColorFirst, ColorFour, ColorSecond, MainFont } from '../data/data';
import MessageBox from '../Components/MessageBox';
import Loader from '../Components/Loader';
import { fetchMyCard, getPlayerStatus, getWallet } from '../api/Api';
import { ThousandSeparator } from '../utilitis/utilities';
import Tooltip from 'react-native-walkthrough-tooltip';
import CardComponent from '../Components/CardComponent';
import MyCardComponent from '../Components/MyCardComponent';
import moment from 'moment';
import WalletRedeemComponent from '../Components/WalletRedeemComponent';

const MID = AsyncStorage.getItem('MID');

interface Card {
  Name: string;
  ImgUrl: string;
  Description: string;
  TierPoints: string;
}
interface myStates {
  Cards: Card[];
  currentCardIndex: number;
  selectedButton: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  isLoading: boolean;
  result: any;
  BalanceCoins: string;
  BalanceRupees: string;
  TodayCoins: string;
  TodayRupees: string;
  toolTipVisible: boolean;
  toolsecondTipVisible: boolean;
  viewCardshow: boolean;
  AvailableBalance: string;
  AvailableBalanceExpireMessage: string;
  showMyCard: boolean; // Add this state
  ExpireData: string;

  MemberImg: string;
  MemberName: string;
  NormalCards: Card[];
  ShowRedeem: boolean;
}

class MyWallet extends React.Component<MyWalletScreenProps, myStates> {
  private myCardRef = React.createRef<any>();
  refRBSheet: any;
  scaleAnim: Animated.Value; // <-- Add this

  constructor(props: MyWalletScreenProps) {
    super(props);
    this.state = {
      currentCardIndex: 0,
      selectedButton: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      isLoading: false,
      toolTipVisible: false,
      toolsecondTipVisible: false,
      viewCardshow: false,
      showMyCard: false, // Initialize this state
      ExpireData: '',
      MemberImg: '',
      MemberName: '',
      result: {
        strDes: 'SUCCESS',
        strReturnMID: 'Guest',
        strMName: 'MEMBER NAME',
        strCurr_R: 'CLASSIC',
        strNext_R: 'CLASSIC',
        strReturn_NextDes1: 'Earn 0 Ballys points to upgrade next card level.',
        strReturn_CurrentDes: '0',
        strCurrentURL_1: '',
        strNextURL_1: '',
        strReturn_CurrentDes1:
          'Earn 0 Ballys points by May  9 2025 to maintaining Current card level.',
        LastRewardPoints: 0,
        LastExpDate: 'Jan  1 2024',
        CurrentExpDate: 'Jan  1 2024',
        CurrentRewardPoints: 0,
        NextExpDate: 'Jan  1 2024',
        TodayTBLPoints: 0,
        TodaySlotPoints: 0,
        TodayTotalPoints: 0,
        TodayMessage: '',
        TodayBallysCoins: 0,
        TodayBallysCoinsMessage: 'Today Earn Points*60',
        TodayLKR: 0,
        TodayLKRMessage: 'Today Earn Points*40',
        LastUpdateDateTime: 'Jan 1 2024  12:00AM',
        Message: '',
        strRturnRes: true,
      },
      BalanceCoins: '0',
      BalanceRupees: '0',
      TodayCoins: '0',
      TodayRupees: '0',
      AvailableBalance: '0',
      ShowRedeem: false,
      AvailableBalanceExpireMessage: '',
      Cards: [
        {
          Name: '',
          ImgUrl: '',
          Description: '',
          TierPoints: '',
        },
      ],
      NormalCards: [
        {
          Name: 'CLASSIC',
          ImgUrl: '../images/Cards/classic.png',
          Description: '(0-1,499 POINTS)',
          TierPoints: '499',
        },
        {
          Name: 'SILVER',
          ImgUrl: '../images/Cards/silver.png',
          Description: '(1,500-4,999 POINTS)',
          TierPoints: '4,999',
        },
        {
          Name: 'GOLD',
          ImgUrl: '../images/Cards/gold.png',
          Description: '(6,000-24,999 POINTS)',
          TierPoints: '24,999',
        },
        {
          Name: 'PLATINUM',
          ImgUrl: '../images/Cards/plat.png',
          Description: '(25,000-74,999 POINTS)',
          TierPoints: '74,999',
        },
        {
          Name: 'DIAMOND',
          ImgUrl: '../images/Cards/diamond.png',
          Description: '(75,000-49,999 POINTS)',
          TierPoints: '49,999 ',
        },
        {
          Name: 'INFINITY',
          ImgUrl: '../images/Cards/infinity.png',
          Description: '(500,000 POINTS & ABOVE)',
          TierPoints: '500,000 ',
        },
      ],
    };
    this.scaleAnim = new Animated.Value(1); // <-- Initialize here
  }

  componentDidMount() {
    this.refRBSheet = React.createRef();
    this.getPlayerStatus();
  }

  async getPlayerStatus() {
    this.setState({ isLoading: true });
    try {
      const LoginType = await AsyncStorage.getItem('Method');
      if (LoginType === '0') {
        this.setState({
          isLoading: false,
          Cards: this.state.NormalCards,
          viewCardshow: true,
        });
      } else {
        const result: any = await getPlayerStatus();
        console.log('getPlayerStatus : ', result);

        if (result.strRturnRes) {
          const Cardone: Card = {
            Name: result.strCurr_R,
            ImgUrl: result.strCurrentURL_1,
            Description: result.strReturn_CurrentDes1,
            TierPoints: '179496',
          };
          const CardTwo: Card = {
            Name: result.strNext_R,
            ImgUrl: result.strNextURL_1,
            Description: result.strReturn_NextDes1,
            TierPoints: '179496',
          };

          this.setState({
            viewCardshow: true,

            result: result,
            Cards: [Cardone, CardTwo],
          });
          this.getWallet();
        } else {
          Keyboard.dismiss();
          this.setState({
            isLoading: false,
            showMessage: true,
            messageType: 'error',
            messageText: 'Please try again',
          });
        }
      }
    } catch (error) {
      this.setState({
        isLoading: false,
        showMessage: true,
        messageType: 'error',
        messageText: 'Server Connection error',
      });
    } finally {
    }
  }

  async getWallet() {
    try {
      const result = await getWallet();
      console.log('Wallet data:', result);

      if (result) {
        this.setState({
          isLoading: false,
          BalanceCoins: ThousandSeparator(result.BallysCoins.toString() || '0'),
          BalanceRupees: ThousandSeparator(
            result.BallysRuppes.toString() || '0',
          ),
          AvailableBalance: result.AvailableBalance,
          AvailableBalanceExpireMessage: result.AvailableBalanceExpireMessage,
        });
      } else {
        this.setState({ isLoading: false });
      }
    } catch (error) {
      console.error(error);
      this.setState({ isLoading: false });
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

  // Helper method to hide message
  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  // Handle message button press
  handleMessagePress = () => {
    this.hideMessage();
  };

  handleCardChange = (index: number) => {
    // Only update if index actually changed to prevent unnecessary re-renders
    if (this.state.currentCardIndex !== index) {
      this.setState({ currentCardIndex: index });
    }
  };

  // Handle VIEW E-CARD button press
  handleViewCardPress = () => {
    // Show MyCardComponent instead of opening RBSheet
    this.getMyCard();
  };

  handleOpen = () => {
    this.setState({ showMyCard: true });
    Animated.timing(this.scaleAnim, {
      toValue: 0.92,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  handleClose = () => {
    Animated.timing(this.scaleAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => this.setState({ showMyCard: false }));
  };

  getCurrentCard = () => {
    const { Cards, currentCardIndex } = this.state;
    if (Cards && Cards.length > 0 && Cards[currentCardIndex]) {
      return Cards[currentCardIndex];
    }
    // Return a default card if no cards are loaded
    return {
      Name: 'INFINITY',
      ImgUrl: require('../images/Cards/gold.png'),
      Description: 'Test',
    };
  };
  calculateProgress = () => {
    const { result } = this.state;

    if (!result || !result.strReturn_CurrentDes) {
      return 0;
    }

    // Parse the percentage value from strReturn_CurrentDes
    // Handle both string and number formats
    let progressValue = 0;

    if (typeof result.strReturn_CurrentDes === 'string') {
      // Extract number from string (handles cases like "87.52%" or "87.52")
      const match = result.strReturn_CurrentDes.match(/(\d+\.?\d*)/);
      if (match) {
        progressValue = parseFloat(match[1]);
      }
    } else if (typeof result.strReturn_CurrentDes === 'number') {
      progressValue = result.strReturn_CurrentDes;
    }

    // Ensure progress is between 0 and 100
    return Math.min(Math.max(progressValue, 0), 100);
  };

  // Progress bar component to render
  renderProgressBar = () => {
    const progress = this.calculateProgress();
    const { result } = this.state;

    if (!result) return null;

    return (
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
        {/* Optional: Show progress percentage text */}
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabelLeft}>
            {progress.toFixed(1)}% Complete
          </Text>
          <Text style={styles.progressLabelRight}>
            {result.strReturn_CurrentDes}
          </Text>
        </View>
      </View>
    );
  };

  // Memoized toggle handlers to prevent unnecessary re-renders
  handleRewardsPress = () => {
    if (this.state.selectedButton) {
      this.setState({ selectedButton: false });
    }
  };

  handlePointsPress = () => {
    if (!this.state.selectedButton) {
      this.setState({ selectedButton: true });
    }
  };

  // Memoized tooltip handlers
  handleTooltipPress = () => {
    this.setState({ toolTipVisible: true });
  };

  handleTooltipClose = () => {
    this.setState({ toolTipVisible: false });
  };

  handleSecondTooltipPress = () => {
    this.setState({ toolsecondTipVisible: true });
  };

  handleSecondTooltipClose = () => {
    this.setState({ toolsecondTipVisible: false });
  };

  async getMyCard() {
    try {
      this.setState({ isLoading: true });

      const MID = (await AsyncStorage.getItem('MID')) as string;
      const memberName = (await AsyncStorage.getItem('strMName')) as string;

      const result: any = await fetchMyCard(MID);

      if (result.strRturnRes) {
        this.setState(
          {
            isLoading: false,
            ExpireData: moment(result.Exp).format('DD/MM/YYYY'),
            MemberImg: `data:image/png;base64,${result.MImage}`,
            MemberName: memberName,
          },
          () => {
            this.handleOpen();
          },
        );
      } else {
        this.showMessageDialog('error', 'Server Connection error');
      }
    } catch (error) {
      console.error(error);
      this.showMessageDialog('error', 'Server Connection error');
    } finally {
      this.setState({ isLoading: false });
    }
  }

  handleRedeem = (type: number) => {
    if (type === 1) {
      this.setState({ ShowRedeem: false });
      this.props.navigation.navigate('ChipBuyingScreen', {
        AccountValue: this.state.AvailableBalance,
        screenType: 1,
      });
    } else if (type === 2) {
      this.setState({ ShowRedeem: false });
      this.props.navigation.navigate('ChipBuyingScreen', {
        AccountValue: this.state.AvailableBalance,
        screenType: 2,
      });
    } else if (type === 3) {
      this.setState({ ShowRedeem: false });
      this.props.navigation.navigate('ChipBuyingScreen', {
        AccountValue: this.state.AvailableBalance,
        screenType: 3,
      });
    }
  };

  render() {
    const currentCard = this.getCurrentCard();

    return (
      <View style={styles.container}>
        <Animated.View
          style={{ flex: 1, transform: [{ scale: this.scaleAnim }] }}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
            removeClippedSubviews={true}
          >
            <View
              onStartShouldSetResponder={() => true}
              style={{ width: '100%', flex: 1 }}
            >
              <View style={{}}>
                {this.state.viewCardshow && (
                  <CardComponent
                    cards={this.state.Cards}
                    onCardChange={this.handleCardChange}
                    viewCardshow={this.state.viewCardshow}
                    onViewCardPress={this.handleViewCardPress}
                  />
                )}
              </View>

              {/* Card Details Section */}
              <View style={styles.detailsContainer}>
                {/* Tier and Benefits */}
                <View style={styles.tierSection}>
                  <Text style={styles.tierTitle}>
                    {currentCard.Name} {this.state.result.strReturnMID}
                  </Text>

                  <TouchableOpacity
                    onPress={() =>
                      this.props.navigation.navigate('MemberBenefitsScreen', {
                        CardImg: this.state.result.strCurrentURL_1,
                        CardName: this.state.result.strCurr_R,
                      })
                    }
                    style={styles.benefitsButton}
                  >
                    <Text style={styles.benefitsText}>Benefits</Text>
                    <FontAwesome6
                      name="chevron-right"
                      size={16}
                      color="#666"
                      iconStyle="solid"
                    />
                  </TouchableOpacity>
                </View>
                {/* Progress Bar */}
                {this.renderProgressBar()}
                {/* Upgrade Message */}
                <Text style={styles.upgradeText}>
                  {currentCard.Description || 'Upgrade your Tier'}
                </Text>

                <View style={styles.toggleContainer}>
                  <TouchableOpacity
                    onPress={this.handleRewardsPress}
                    style={[
                      styles.pointsButton,
                      this.state.selectedButton
                        ? { backgroundColor: '#e0e0e0' }
                        : { backgroundColor: ColorFirst },
                    ]}
                  >
                    <Text
                      style={{
                        textAlign: 'center',
                        color: this.state.selectedButton ? '#000' : '#fff',
                        fontWeight: 'bold',
                        fontFamily: MainFont,
                      }}
                    >
                      REWARDS
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={this.handlePointsPress}
                    style={[
                      styles.pointsButton,
                      !this.state.selectedButton
                        ? { backgroundColor: '#e0e0e0' }
                        : { backgroundColor: ColorFirst },
                    ]}
                  >
                    <Text
                      style={{
                        textAlign: 'center',
                        color: !this.state.selectedButton ? '#000' : '#fff',
                        fontWeight: 'bold',
                        fontFamily: MainFont,
                      }}
                    >
                      POINTS
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.dollarsSection}>
                  <View style={styles.dollarsSectionHeader}>
                    <Text style={styles.dollarsTitle}>Available Balance</Text>
                    <Tooltip
                      isVisible={this.state.toolTipVisible}
                      content={<Text>{this.state.result.TodayLKRMessage}</Text>}
                      placement="top"
                      backgroundColor="transparent"
                      onClose={this.handleTooltipClose}
                    >
                      <TouchableOpacity onPress={this.handleTooltipPress}>
                        <FontAwesome6
                          name="circle-info"
                          size={18}
                          color="#666"
                          iconStyle="solid"
                        />
                      </TouchableOpacity>
                    </Tooltip>
                  </View>

                  <View style={styles.dollarsRow}>
                    <View style={styles.dollarsColumn}>
                      <Text style={styles.dollarsLabel}>Available Balance</Text>
                      <Text style={styles.dollarsAmount}>
                        {ThousandSeparator(this.state.AvailableBalance || '0')}{' '}
                        LKRc
                      </Text>
                    </View>
                    <View
                      style={[
                        {
                          paddingLeft: 20,

                          flex: 0.7,
                          marginTop: 10,
                        },
                      ]}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          this.setState({ ShowRedeem: true });
                        }}
                        style={{
                          backgroundColor: ColorFirst,
                          flex: 1,
                          alignItems: 'center',
                          width: '100%',
                          // paddingLeft: 20,

                          borderRadius: 30,
                          justifyContent: 'center',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 14,
                            color: 'white',
                            textAlign: 'center',
                            width: '100%',
                            fontWeight: 'bold',
                            fontFamily: MainFont,
                          }}
                        >
                          REDEEM
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.dateTitle}>
                    {this.state.AvailableBalanceExpireMessage}
                  </Text>
                </View>

                {/* Resort Dollars Section */}
                <View style={styles.dollarsSection}>
                  <View style={styles.dollarsSectionHeader}>
                    <Text style={styles.dollarsTitle}>
                      {this.state.selectedButton
                        ? 'TIER POINTS'
                        : 'BALLYS COINS'}
                    </Text>
                    <Tooltip
                      isVisible={this.state.toolTipVisible}
                      content={<Text>{this.state.result.TodayLKRMessage}</Text>}
                      placement="top"
                      backgroundColor="transparent"
                      onClose={this.handleTooltipClose}
                    >
                      <TouchableOpacity onPress={this.handleTooltipPress}>
                        <FontAwesome6
                          name="circle-info"
                          size={18}
                          color="#666"
                          iconStyle="solid"
                        />
                      </TouchableOpacity>
                    </Tooltip>
                  </View>

                  <View style={styles.dollarsRow}>
                    <View style={styles.dollarsColumn}>
                      <Text style={styles.dollarsLabel}>
                        {this.state.selectedButton
                          ? 'CURRENT TIER POINTS'
                          : 'TODAY'}
                      </Text>
                      <Text style={styles.dollarsAmount}>
                        {this.state.selectedButton
                          ? ThousandSeparator(
                              this.state.result.CurrentRewardPoints,
                            )
                          : ThousandSeparator(
                              this.state.result.TodayBallysCoins,
                            )}
                      </Text>
                    </View>
                    <View style={styles.dollarsColumn}>
                      <Text style={styles.dollarsLabel}>
                        {this.state.selectedButton
                          ? 'LAST TIER POINTS'
                          : 'BALANCE'}
                      </Text>
                      <Text style={styles.dollarsAmount}>
                        {this.state.selectedButton
                          ? ThousandSeparator(
                              this.state.result.LastRewardPoints,
                            )
                          : ThousandSeparator(this.state.BalanceCoins)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.dateTitle}>
                    {this.state.result.LastUpdateDateTime}
                  </Text>
                </View>
                <View style={styles.dollarsSection}>
                  <View style={styles.dollarsSectionHeader}>
                    <Text style={styles.dollarsTitle}>
                      {this.state.selectedButton
                        ? 'EARN POINTS'
                        : 'BALLYS RUPEES'}
                    </Text>
                    <Tooltip
                      isVisible={this.state.toolsecondTipVisible}
                      content={<Text>{this.state.result.TodayLKRMessage}</Text>}
                      placement="top"
                      backgroundColor="transparent"
                      onClose={this.handleSecondTooltipClose}
                    >
                      <TouchableOpacity onPress={this.handleSecondTooltipPress}>
                        <FontAwesome6
                          name="circle-info"
                          size={18}
                          color="#666"
                          iconStyle="solid"
                        />
                      </TouchableOpacity>
                    </Tooltip>
                  </View>

                  <View style={styles.dollarsRow}>
                    <View style={styles.dollarsColumn}>
                      <Text style={styles.dollarsLabel}>
                        {this.state.selectedButton
                          ? 'SLOT POINTS EARNED'
                          : 'TODAY'}
                      </Text>
                      <Text style={styles.dollarsAmount}>
                        {this.state.selectedButton
                          ? ThousandSeparator(this.state.result.TodaySlotPoints)
                          : ThousandSeparator(this.state.result.TodayLKR)}
                      </Text>
                    </View>
                    <View style={styles.dollarsColumn}>
                      <Text style={styles.dollarsLabel}>
                        {this.state.selectedButton
                          ? 'TABLE POINTS EARNED'
                          : 'BALANCE'}
                      </Text>
                      <Text style={styles.dollarsAmount}>
                        {this.state.selectedButton
                          ? ThousandSeparator(this.state.result.TodayTBLPoints)
                          : ThousandSeparator(this.state.BalanceRupees)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.dateTitle}>
                    {this.state.result.LastUpdateDateTime}
                  </Text>
                </View>

                {/* Dollars History */}
                <TouchableOpacity
                  onPress={() => {
                    this.props.navigation.navigate('RewardsHistoryScreen');
                  }}
                  style={styles.historyButton}
                >
                  <FontAwesome6
                    name="clock-rotate-left"
                    size={18}
                    color="#666"
                    iconStyle="solid"
                  />
                  <Text style={styles.historyText}>Points History</Text>
                  <FontAwesome6
                    name="chevron-right"
                    size={16}
                    color="#666"
                    iconStyle="solid"
                  />
                </TouchableOpacity>

                {/* Offers & Redemptions */}
                <View style={styles.offersSection}>
                  <Text style={styles.offersTitle}>Offers & Redemptions</Text>

                  <View style={styles.offersGrid}>
                    <TouchableOpacity style={styles.offerItem}>
                      <FontAwesome6
                        name="gift"
                        size={28}
                        color="#666"
                        iconStyle="solid"
                      />
                      <Text style={styles.offerText}>My Offers</Text>
                    </TouchableOpacity>
                    {/* 
                    <TouchableOpacity style={styles.offerItem}>
                      <FontAwesome6
                        name="square-parking"
                        size={28}
                        color="#666"
                        iconStyle="solid"
                      />
                      <Text style={styles.offerText}>Parking</Text>
                    </TouchableOpacity> */}

                    <TouchableOpacity
                      style={styles.offerItem}
                      onPress={() =>
                        this.props.navigation.navigate(
                          'TransactionHistoryScreen',
                        )
                      }
                    >
                      <FontAwesome6
                        name="clock-rotate-left"
                        size={28}
                        color="#666"
                        iconStyle="solid"
                      />
                      <Text style={styles.offerText}>Transaction History</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
        <WalletRedeemComponent
          balance={this.state.AvailableBalance}
          open={this.state.ShowRedeem}
          onClose={() => this.setState({ ShowRedeem: false })}
          onClick={type => this.handleRedeem(type)}
        />
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
        <Loader isShow={this.state.isLoading} />
        <MyCardComponent
          open={this.state.showMyCard}
          onClose={this.handleClose} // <-- Use handleClose to animate
          cardImg={this.state.result.strCurrentURL_1}
          memberImg={this.state.MemberImg}
          expireData={this.state.ExpireData}
          cardTier={this.state.result.strCurr_R}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  detailsContainer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  tierSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  tierTitle: {
    fontSize: 22,
    // fontWeight: 'bold',
    color: '#333',
    fontFamily: MainFont,
  },
  benefitsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitsText: {
    fontSize: 16,
    color: '#666',
    marginRight: 5,
    fontFamily: MainFont,
  },
  upgradeText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 20,
    lineHeight: 22,
    fontFamily: MainFont,
  },
  // Progress Bar Styles
  progressBarContainer: {
    marginVertical: 15,
    paddingHorizontal: 5,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: ColorFirst,
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressLabelLeft: {
    fontSize: 12,
    color: '#666',
    fontFamily: MainFont,
  },
  progressLabelRight: {
    fontSize: 12,
    color: '#666',
    fontFamily: MainFont,
  },
  toggleContainer: {
    width: '100%',
    backgroundColor: '#e0e0e0',
    height: 50,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 10,
  },
  fastTrackButton: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 25,
  },
  fastTrackText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    textDecorationLine: 'underline',
    fontFamily: MainFont,
  },
  membershipNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 25,
    fontFamily: MainFont,
  },
  dollarsSection: {
    backgroundColor: '#e2e3da',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  dollarsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
    borderBottomWidth: 1,
  },
  dollarsTitle: {
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: MainFont,
  },
  dateTitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
    fontWeight: '500',
    textAlign: 'right',
    fontFamily: MainFont,
  },
  dollarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dollarsColumn: {
    flex: 1,
  },
  dollarsLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
    fontWeight: '500',
    fontFamily: MainFont,
  },
  dollarsAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: MainFont,
  },
  earnedSection: {
    marginBottom: 15,
  },
  dataTimestamp: {
    fontSize: 12,
    color: '#999',
    fontFamily: MainFont,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 25,
  },
  historyText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
    fontFamily: MainFont,
  },
  offersSection: {
    marginBottom: 30,
  },
  offersTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    fontFamily: MainFont,
  },
  offersGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  offerItem: {
    alignItems: 'center',
    flex: 1,
  },

  offerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
    fontWeight: '500',
    fontFamily: MainFont,
  },
  offersvgText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
    fontFamily: MainFont,
  },
  pointsButton: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 30,
  },
});

export default React.memo(MyWallet);
