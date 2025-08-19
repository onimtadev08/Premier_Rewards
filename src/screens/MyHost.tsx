/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  Linking,
  Image,
  FlatList,
  Text,
  Keyboard,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  RefreshControl,
  Alert,
  Animated,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';

import { getHostApi } from '../api/Api.tsx';

import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Loader from '../Components/Loader.tsx';
import { Hosts } from '../model/model.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import ChatModal from '../model/ChatModal.tsx';
import MessageContext from '../conext/message.tsx';
import { ColorFirst, ColorFour, MainFont } from '../data/data.tsx';
import {
  Phone,
  MessageCircle,
  MapPin,
  Star,
  Search,
  X,
} from 'react-native-feather';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  HostData: Hosts[];
  showChatModal: boolean;
  selectedHostName: string;
  refreshing: boolean;
  fadeAnim: Animated.Value;
  searchQuery: string;
  filteredHostData: Hosts[];
  isSearchActive: boolean;
}

interface myProps {
  navigation: any;
  router: any;
}

class MyHost extends Component<myProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  backHandler: any;
  static contextType = MessageContext;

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
      HostData: [],
      showChatModal: false,
      selectedHostName: '',
      refreshing: false,
      fadeAnim: new Animated.Value(0),
      searchQuery: '',
      filteredHostData: [],
      isSearchActive: false,
    };
  }

  componentWillUnmount() {
    AsyncStorage.removeItem('HostName');
    this.backHandler.remove();
  }

  async componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;
    await this.getHost();

    // Fade in animation
    Animated.timing(this.state.fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }

  handleBackPress = () => {
    if (this.state.isSearchActive && this.state.searchQuery) {
      this.clearSearch();
      return true;
    }
    if (this.state.showChatModal) {
      this.closeChatModal();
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
  };

  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  handleMessagePress = () => {
    this.hideMessage();
  };

  closeChatModal = () => {
    this.setState({
      selectedHostName: '',
      showChatModal: false,
    });
  };

  onRefresh = async () => {
    this.setState({ refreshing: true });
    await this.getHost();
    this.setState({ refreshing: false });
  };

  // Search functionality
  handleSearch = (query: string) => {
    this.setState({
      searchQuery: query,
      isSearchActive: query.length > 0,
    });

    if (query.length === 0) {
      this.setState({ filteredHostData: this.state.HostData });
      return;
    }

    const filtered = this.state.HostData.filter(host => {
      const searchFields = [
        host.M_Name?.toLowerCase() || '',
        host.M_Language?.toLowerCase() || '',
        host.M_Mobile?.toLowerCase() || '',
      ];

      const searchTerm = query.toLowerCase();
      return searchFields.some(field => field.includes(searchTerm));
    });

    this.setState({ filteredHostData: filtered });
  };

  clearSearch = () => {
    this.setState({
      searchQuery: '',
      filteredHostData: this.state.HostData,
      isSearchActive: false,
    });
    Keyboard.dismiss();
  };

  getDisplayData = () => {
    return this.state.isSearchActive
      ? this.state.filteredHostData
      : this.state.HostData;
  };

  async getHost() {
    this.setState({ isLoading: true });
    try {
      const result: any = await getHostApi();

      await AsyncStorage.setItem('myHost', JSON.stringify(result.data));

      if (result.strRturnRes) {
        this.setState({
          isLoading: false,
          HostData: result.data,
          filteredHostData: result.data,
        });
      } else {
        Keyboard.dismiss();
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Unable to load hosts. Please try again.',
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

  handleActionPress = (
    action: string,
    phoneNumber: string,
    hostName: string,
  ) => {
    const cleanPhone = phoneNumber.split('/', 2)[0];

    switch (action) {
      case 'whatsapp':
        Linking.openURL(
          `whatsapp://send?text=Hello ${hostName}&phone=${cleanPhone}`,
        ).catch(() => {
          Alert.alert(
            'WhatsApp Not Found',
            'Please install WhatsApp to use this feature.',
          );
        });
        break;
      case 'call':
        Alert.alert('Make a Call', `Call ${hostName} at ${cleanPhone}?`, [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Call', onPress: () => Linking.openURL(`tel:${cleanPhone}`) },
        ]);
        break;
      case 'hotline_whatsapp':
        const hotlinePhone = phoneNumber.split('/', 2)[1];
        Linking.openURL(
          `whatsapp://send?text=Emergency assistance needed&phone=${hotlinePhone}`,
        ).catch(() => {
          Alert.alert(
            'WhatsApp Not Found',
            'Please install WhatsApp to use this feature.',
          );
        });
        break;
      case 'hotline_call':
        const hotlineNumber = phoneNumber.split('/', 2)[1];
        Alert.alert(
          '24 Hour Hotline',
          `Call emergency hotline ${hotlineNumber}?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Call Now',
              onPress: () => Linking.openURL(`tel:${hotlineNumber}`),
            },
          ],
        );
        break;
    }
  };

  renderActionButton = (
    iconName: string,
    color: string,
    onPress: () => void,
    label?: string,
  ) => {
    return (
      <View style={styles.actionButtonContainer}>
        <TouchableOpacity
          style={[styles.actionButton, { borderColor: color }]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {iconName === 'whatsapp' ? (
            <FontAwesome6
              name="whatsapp"
              size={24}
              color={color}
              iconStyle="brand"
            />
          ) : iconName === 'phone' ? (
            <Phone stroke={color} fill="transparent" width={24} height={24} />
          ) : (
            <MessageCircle
              stroke={color}
              fill="transparent"
              width={24}
              height={24}
            />
          )}
        </TouchableOpacity>
        {label && <Text style={styles.actionButtonLabel}>{label}</Text>}
      </View>
    );
  };

  renderItem = ({ item, index }: { item: Hosts; index: number }) => {
    return (
      <Animated.View
        style={[
          styles.hostCard,
          {
            opacity: this.state.fadeAnim,
            transform: [
              {
                translateY: this.state.fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#ffffff', '#f8f9fa']}
          style={styles.cardGradient}
        >
          {/* Host Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: item.Img_Url }} style={styles.hostAvatar} />
              <View style={styles.onlineIndicator} />
            </View>

            <View style={styles.hostInfo}>
              <Text style={styles.hostName}>{item.M_Name}</Text>
              <View style={styles.languageContainer}>
                <Text style={styles.hostLanguage}>{item.M_Language}</Text>
              </View>
            </View>
          </View>

          {/* Contact Section */}
          <View style={styles.contactSection}>
            <View style={styles.phoneContainer}>
              <Phone stroke="#666" fill="transparent" width={18} height={18} />
              <Text style={styles.phoneNumber}>
                {item.M_Mobile.split('/', 2)[0]}
              </Text>
            </View>

            {/* Main Action Buttons */}
            <View style={styles.actionButtonsRow}>
              {this.renderActionButton(
                'whatsapp',
                '#8b7e64',
                () =>
                  this.handleActionPress(
                    'whatsapp',
                    item.M_Mobile,
                    item.M_Name,
                  ),
                'WhatsApp',
              )}

              {this.renderActionButton(
                'phone',
                ColorFirst,
                () =>
                  this.handleActionPress('call', item.M_Mobile, item.M_Name),
                'Call',
              )}

              {this.renderActionButton(
                'message',
                '#8b7e64',
                () => this.openChatModal(item),
                'Chat',
              )}
            </View>
          </View>

          {/* Emergency Hotline Section */}
          <View style={styles.hotlineSection}>
            <View style={styles.hotlineHeader}>
              <View style={styles.emergencyBadge}>
                <Text style={styles.emergencyText}>24/7 EMERGENCY</Text>
              </View>
            </View>

            <Text style={styles.hotlineNumber}>
              {item.M_Mobile.split('/', 2)[1]}
            </Text>

            <View style={styles.hotlineActions}>
              <TouchableOpacity
                style={[styles.hotlineButton, { backgroundColor: '#8b7e64' }]}
                onPress={() =>
                  this.handleActionPress(
                    'hotline_whatsapp',
                    item.M_Mobile,
                    item.M_Name,
                  )
                }
                activeOpacity={0.8}
              >
                <FontAwesome6
                  name="whatsapp"
                  size={18}
                  color="white"
                  iconStyle="brand"
                />
                <Text style={styles.hotlineButtonText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.hotlineButton, { backgroundColor: '#8b7e64' }]}
                onPress={() =>
                  this.handleActionPress(
                    'hotline_call',
                    item.M_Mobile,
                    item.M_Name,
                  )
                }
                activeOpacity={0.8}
              >
                <Phone stroke="white" fill="white" width={18} height={18} />
                <Text style={styles.hotlineButtonText}>Call Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    );
  };

  openChatModal(item: Hosts) {
    this.setState({
      showChatModal: true,
      selectedHostName: item.M_Name,
    });
  }

  renderEmptyState = () => {
    const isSearchEmpty =
      this.state.isSearchActive && this.state.filteredHostData.length === 0;

    return (
      <View style={styles.emptyState}>
        {isSearchEmpty ? (
          <>
            <Search stroke="#ccc" width={48} height={48} />
            <Text style={styles.emptyStateTitle}>No Results Found</Text>
            <Text style={styles.emptyStateMessage}>
              No hosts match "{this.state.searchQuery}"{'\n'}
              Try searching with different keywords
            </Text>
            <TouchableOpacity
              style={styles.clearSearchButton}
              onPress={this.clearSearch}
            >
              <Text style={styles.clearSearchText}>Clear Search</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.emptyStateTitle}>No Hosts Available</Text>
            <Text style={styles.emptyStateMessage}>
              Pull down to refresh and load available hosts
            </Text>
          </>
        )}
      </View>
    );
  };

  render(): React.ReactNode {
    return (
      <View style={styles.mainContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerSubtitle}>
                {this.state.isSearchActive
                  ? `${this.state.filteredHostData.length} of ${this.state.HostData.length} hosts`
                  : `${this.state.HostData.length} hosts available`}
              </Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Search
                stroke="#999"
                width={20}
                height={20}
                style={styles.searchIcon}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search hosts by name, language..."
                placeholderTextColor="#999"
                value={this.state.searchQuery}
                onChangeText={this.handleSearch}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {this.state.searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={this.clearSearch}
                  style={styles.clearButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <X stroke="#999" width={18} height={18} />
                </TouchableOpacity>
              )}
            </View>

            {this.state.isSearchActive && (
              <TouchableOpacity
                onPress={this.clearSearch}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Host List */}
        <View style={styles.listContainer}>
          <FlatList
            data={this.getDisplayData()}
            renderItem={this.renderItem}
            keyExtractor={(item, index) => `${item.M_Mobile}_${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              this.getDisplayData().length === 0 && styles.listContentEmpty,
            ]}
            refreshControl={
              <RefreshControl
                refreshing={this.state.refreshing}
                onRefresh={this.onRefresh}
                colors={[ColorFirst]}
                tintColor={ColorFirst}
              />
            }
            ListEmptyComponent={
              !this.state.isLoading ? this.renderEmptyState : null
            }
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
            keyboardShouldPersistTaps="handled"
          />
        </View>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />

        <Loader isShow={this.state.isLoading} />

        <ChatModal
          visible={this.state.showChatModal}
          onClose={this.closeChatModal}
          selectedHostName={this.state.selectedHostName}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  headerSubtitle: {
    marginBottom: 10,
    fontSize: 16,
    color: '#666',
    fontFamily: MainFont,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flex: 1,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: ColorFirst,
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  listContentEmpty: {
    flex: 1,
    justifyContent: 'center',
  },
  itemSeparator: {
    height: 16,
  },
  hostCard: {
    borderRadius: 16,
    backgroundColor: 'white',
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardGradient: {
    padding: 10,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  hostAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: ColorFirst,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: 'white',
  },
  hostInfo: {
    flex: 1,
  },
  hostName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
    fontFamily: MainFont,
  },
  languageContainer: {
    backgroundColor: ColorFirst + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  hostLanguage: {
    color: ColorFirst,
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },

  contactSection: {
    marginBottom: 20,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  phoneNumber: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButtonContainer: {
    alignItems: 'center',
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'white',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#ccc',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButtonLabel: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  hotlineSection: {
    flex: 1,
    backgroundColor: ColorFour,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: ColorFirst,
    justifyContent: 'center',
    marginRight: 10,
  },
  hotlineHeader: {
    marginBottom: 12,
  },
  emergencyBadge: {
    backgroundColor: ColorFirst,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  emergencyText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  hotlineNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  hotlineActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hotlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 0.48,
    marginRight: 10,
    justifyContent: 'center',
    marginBottom: 10,
  },
  hotlineButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  emptyStateMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  clearSearchButton: {
    backgroundColor: ColorFirst,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  clearSearchText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default React.memo(MyHost);
