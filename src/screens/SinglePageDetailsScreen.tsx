import React, { Component } from 'react';
import {
  BackHandler,
  Keyboard,
  View,
  StyleSheet,
  ScrollView,
  Text,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Animated,
  Dimensions,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { getSinglePageDetailsApi } from '../api/Api.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';
import { SinglePageDetailsScreenProps } from '../Components/Navigation.tsx';
import { ColorFour, MainFont } from '../data/data.tsx';

const { width, height } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  page_title: string;
  page_description: any[];
  banner_img: string;
  refreshing: boolean;
  scrollY: Animated.Value;
  headerOpacity: Animated.Value;
}

class SinglePageDetailsScreen extends Component<
  SinglePageDetailsScreenProps,
  myStates
> {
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
      page_title: '',
      page_description: [],
      banner_img: '',
      refreshing: false,
      scrollY: new Animated.Value(0),
      headerOpacity: new Animated.Value(0),
    };
  }

  componentWillUnmount() {
    if (this.backHandler) {
      this.backHandler.remove();
    }
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    this.getSinglePageDetails();
    this.setupScrollListener();
  }

  setupScrollListener = () => {
    this.state.scrollY.addListener(({ value }) => {
      const headerOpacity = Math.min(value / 100, 1);
      this.state.headerOpacity.setValue(headerOpacity);
    });
  };

  handleBackPress = () => {
    if (this.props.navigation.canGoBack()) {
      this.props.navigation.goBack();
      return true;
    }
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
    if (this.state.messageType === 'success') {
      this.hideMessage();
      setTimeout(() => {
        if (this.props.navigation.canGoBack()) {
          this.props.navigation.goBack();
        }
      }, 300);
    } else {
      this.hideMessage();
    }
  };

  onRefresh = () => {
    this.setState({ refreshing: true });
    this.getSinglePageDetails();
  };

  async getSinglePageDetails() {
    if (!this.state.refreshing) {
      this.setState({ isLoading: true });
    }

    try {
      const result: any = await getSinglePageDetailsApi(
        this.props.route.params.Page?.toString(),
      );

      if (result.message === 'success') {
        this.setState({
          isLoading: false,
          refreshing: false,
          page_title: result.result[0].page_title,
          page_description: result.result[0].page_description,
          banner_img: result.result[0].banner_img,
        });
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
          refreshing: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Unable to load content. Please try again.',
        });
      }
    } catch (error) {
      this.setState({
        isLoading: false,
        refreshing: false,
        showMessage: true,
        messageType: 'error',
        messageText:
          'Connection error. Please check your internet and try again.',
      });
    }
  }

  renderHeader = () => {
    const { page_title, banner_img } = this.state;

    return (
      <View style={styles.headerContainer}>
        {/* Background - Banner or Gradient */}
        <View style={styles.backgroundContainer}>
          {banner_img ? (
            <Image
              source={{ uri: banner_img }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.defaultBackground} />
          )}
          <View style={styles.overlay} />
        </View>

        {/* Title at bottom of header */}
        <View style={styles.titleContainer}></View>
      </View>
    );
  };

  renderContentItem = (data: any, index: number) => {
    return (
      <Animated.View
        key={index}
        style={[
          styles.contentItem,
          {
            opacity: 1,
            transform: [{ translateY: 0 }],
          },
        ]}
      >
        {data.P ? (
          <View style={styles.paragraphContainer}>
            <Text style={styles.paragraphText}>{data.P}</Text>
          </View>
        ) : null}

        {data.UL ? (
          <View style={styles.bulletContainer}>
            <View style={styles.bulletPoint} />
            <Text style={styles.bulletText}>{data.UL}</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  };

  render(): React.ReactNode {
    const { page_description, isLoading, refreshing } = this.state;

    return (
      <View style={styles.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Fixed Navigation Bar */}
        <Animated.View
          style={[styles.navBar, { opacity: this.state.headerOpacity }]}
        >
          <SafeAreaView style={styles.navBarSafe}>
            <View style={styles.navBarContent}>
              <Text style={styles.navTitle} numberOfLines={1}>
                {this.state.page_title}
              </Text>
            </View>
          </SafeAreaView>
        </Animated.View>

        {/* Floating Back Button */}
        <View style={styles.floatingNav}>
          <SafeAreaView></SafeAreaView>
        </View>

        <ScrollView
          ref={this.scrollRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: this.state.scrollY } } }],
            { useNativeDriver: false },
          )}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={this.onRefresh}
              colors={['#667eea']}
              tintColor="#667eea"
              progressViewOffset={250}
            />
          }
        >
          {/* Header Section */}
          {this.renderHeader()}

          {/* Content Container */}
          <View style={styles.contentContainer}>
            {page_description.length > 0 ? (
              <View style={styles.contentWrapper}>
                {page_description.map((data, index) =>
                  this.renderContentItem(data, index),
                )}
              </View>
            ) : !isLoading && !refreshing ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No content available</Text>
                <TouchableOpacity
                  onPress={this.onRefresh}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Tap to refresh</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Message Box */}
        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />

        {/* Loading Indicator */}
        {isLoading && <Loader isShow={isLoading} />}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  // Navigation Bar Styles
  navBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  navBarSafe: {
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight || 0,
  },
  navBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 56,
  },
  navBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBackButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '400',
    fontFamily: MainFont,
  },
  navTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginHorizontal: 16,
    fontFamily: MainFont,
  },

  // Floating Navigation
  floatingNav: {
    position: 'absolute',
    top: 0,
    left: 16,
    zIndex: 999,
  },
  floatingBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  floatingBackButtonText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '400',
    fontFamily: MainFont,
  },

  // Header Section
  headerContainer: {
    height: 280,
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  defaultBackground: {
    width: '100%',
    height: '100%',
    backgroundColor: ColorFour,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  titleContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    lineHeight: 36,
    fontFamily: MainFont,
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  // Content Container
  contentContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -30,
    minHeight: height - 250,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  contentWrapper: {
    padding: 24,
  },
  contentItem: {
    marginBottom: 16,
  },
  paragraphContainer: {
    marginBottom: 4,
  },
  paragraphText: {
    fontSize: 17,
    lineHeight: 26,
    color: '#374151',
    fontWeight: '400',
    letterSpacing: 0.2,
    fontFamily: MainFont,
  },
  bulletContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft: 8,
    marginBottom: 4,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#667eea',
    marginRight: 12,
    marginTop: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 17,
    lineHeight: 26,
    color: '#374151',
    fontWeight: '400',
    letterSpacing: 0.2,
    fontFamily: MainFont,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#9ca3af',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: MainFont,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#667eea',
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: MainFont,
  },
  bottomSpacing: {
    height: 32,
  },
});

export default SinglePageDetailsScreen;
