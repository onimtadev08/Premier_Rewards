/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  Platform,
  FlatList,
  BackHandler,
  Keyboard,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  Animated,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  MainFont,
} from '../data/data.tsx';

import { getWhereToRedeem } from '../api/Api.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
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
  refreshing: boolean;
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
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

class WhereToRedeemScreen extends Component<myProps, myStates> {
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
      page_title: '',
      page_description: [],
      banner_img: '',
      Partners: [],
      ShoppingCredit: '0.0',
      refreshing: false,
      fadeAnim: new Animated.Value(0),
      slideAnim: new Animated.Value(50),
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
    this.whereToRedeem();
    this.animateEntrance();
  }

  animateEntrance = () => {
    Animated.parallel([
      Animated.timing(this.state.fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(this.state.slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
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
    this.whereToRedeem().then(() => {
      this.setState({ refreshing: false });
    });
  };

  async whereToRedeem(): Promise<void> {
    this.setState({ isLoading: true });

    try {
      const MID = (await AsyncStorage.getItem('MID')) as string;
      const result: any = await getWhereToRedeem(MID);

      if (result.strRturnRes) {
        this.setState({
          ShoppingCredit: result.ShoppingCredit,
          Partners: result.Locations,
          isLoading: false,
        });
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Unable to load partners. Please try again.',
        });
      }
    } catch (error) {
      this.setState({
        isLoading: false,
        showMessage: true,
        messageType: 'error',
        messageText:
          'Connection error. Please check your internet and try again.',
      });
    }
  }

  handleBackPress = () => {
    return true;
  };

  renderHeader = () => {
    return (
      <Animated.View
        style={[
          styles.headerContainer,
          {
            opacity: this.state.fadeAnim,
            transform: [{ translateY: this.state.slideAnim }],
          },
        ]}
      >
        <View style={styles.pointsCard}>
          <LinearGradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            colors={[ColorFirst, ColorSecond || '#FFD700']}
            style={styles.pointsGradient}
          >
            <View style={styles.pointsContent}>
              <Text style={styles.pointsLabel}>Available Points</Text>
              <Text style={styles.pointsValue}>
                {this.state.ShoppingCredit}
              </Text>
              <Text style={styles.pointsSubtext}>Ready to redeem</Text>
            </View>
          </LinearGradient>
        </View>
      </Animated.View>
    );
  };

  renderPartnerItem = ({ item, index }: { item: Partner; index: number }) => {
    return (
      <Animated.View
        style={[
          styles.partnerCard,
          {
            opacity: this.state.fadeAnim,
            transform: [
              {
                translateY: Animated.add(
                  this.state.slideAnim,
                  new Animated.Value(index * 20),
                ),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.partnerContent}
          activeOpacity={0.7}
          onPress={() => {
            // Handle partner selection
          }}
        >
          <View style={styles.partnerImageContainer}>
            <FastImage
              source={{ uri: item.URL }}
              style={styles.partnerImage}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>

          <View style={styles.partnerInfo}>
            <Text style={styles.partnerName} numberOfLines={2}>
              {item.hp}
            </Text>
            <Text style={styles.partnerDescription} numberOfLines={3}>
              {item.Des}
            </Text>
            {/* <View style={styles.partnerFooter}>
              <Text style={styles.redeemText}>Tap to redeem</Text>
              <FontAwesome6
                name="arrow-right"
                size={14}
                color={ColorFirst}
                iconStyle="solid"
              />
            </View> */}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  renderEmptyState = () => {
    return (
      <View style={styles.emptyState}>
        <FontAwesome6
          name="store"
          size={60}
          color="#94A3B8"
          iconStyle="solid"
        />
        <Text style={styles.emptyStateTitle}>No Partners Available</Text>
        <Text style={styles.emptyStateDescription}>
          We're working on adding more partners for you to redeem your points.
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={this.whereToRedeem}
        >
          <FontAwesome6
            name="rotate-right"
            size={16}
            color="#FFFFFF"
            iconStyle="solid"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  };

  render(): React.ReactNode {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <View style={styles.container}>
          {this.renderHeader()}

          <View style={styles.partnersSection}>
            <Text style={styles.sectionTitle}>Where to Redeem</Text>
            <Text style={styles.sectionSubtitle}>
              Choose from our trusted partner locations
            </Text>

            <FlatList
              data={this.state.Partners}
              renderItem={this.renderPartnerItem}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
              ListEmptyComponent={this.renderEmptyState}
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={this.onRefresh}
                  colors={[ColorFirst]}
                  tintColor={ColorFirst}
                />
              }
            />
          </View>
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
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  pointsCard: {
    borderRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  pointsGradient: {
    borderRadius: 20,
    padding: 20,
    minHeight: 120,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointsContent: {
    flex: 1,
  },
  pointsLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: MainFont,
    opacity: 0.9,
    marginBottom: 5,
  },
  pointsValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    fontFamily: MainFont,
    marginBottom: 5,
  },
  pointsSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: MainFont,
    opacity: 0.8,
  },
  pointsIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsIconText: {
    fontSize: 24,
  },
  partnersSection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    fontFamily: MainFont,
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#64748B',
    fontFamily: MainFont,
    marginBottom: 20,
  },
  listContainer: {
    paddingBottom: 20,
  },
  partnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  partnerContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  partnerImageContainer: {
    position: 'relative',
  },
  partnerImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  partnerBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  partnerBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  partnerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    fontFamily: MainFont,
    marginBottom: 8,
  },
  partnerDescription: {
    fontSize: 14,
    color: '#64748B',
    fontFamily: MainFont,
    lineHeight: 20,
    marginBottom: 12,
  },
  partnerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  redeemText: {
    fontSize: 14,
    color: ColorFirst,
    fontWeight: '600',
    fontFamily: MainFont,
  },
  arrowIcon: {
    fontSize: 16,
    color: ColorFirst,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateIcon: {
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    fontFamily: MainFont,
    marginBottom: 10,
    textAlign: 'center',
    marginTop: 20,
  },
  emptyStateDescription: {
    fontSize: 16,
    color: '#64748B',
    fontFamily: MainFont,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: ColorFirst,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: MainFont,
  },
});

export default WhereToRedeemScreen;
