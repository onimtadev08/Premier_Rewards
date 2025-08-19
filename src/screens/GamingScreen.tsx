/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  FlatList,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  Image,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Animated,
  Platform,
} from 'react-native';

import { ColorFirst, ColorFour, ColorSecond, MainFont } from '../data/data.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { BottomStack, GamingProps } from '../Components/Navigation.tsx';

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
  Games: Game[];
  scrollY: Animated.Value;
}

interface Game {
  Name: string;
  Description: string;
  Img: string;
  ApiNum: string;
  category?: string;
  popularity?: number;
}

class GamingScreen extends Component<GamingProps, myStates> {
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
      scrollY: new Animated.Value(0),

      page_title: '',
      page_description: [],
      banner_img: '',
      Games: [
        {
          Name: 'BACCARAT',
          Description:
            'Experience the elegance of Baccarat, the most popular card game in Asia. Play at both high and low stakes tables available 24/7.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '111',
          category: 'Card Games',
          popularity: 95,
        },
        {
          Name: 'ROULETTE',
          Description:
            'Spin the wheel of fortune! Place your bets on red or black numbered compartments and watch the excitement unfold.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '55',
          category: 'Table Games',
          popularity: 90,
        },
        {
          Name: 'BLACKJACK',
          Description:
            'Beat the dealer in this classic card game. Get as close to 21 as possible without going over.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '600',
          category: 'Card Games',
          popularity: 88,
        },
        {
          Name: 'SABONG CARDS',
          Description:
            'A unique and exciting card game. Simply wager on whether the winning card appears in MERON or WALA.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '601',
          category: 'Specialty',
          popularity: 75,
        },
        {
          Name: 'ASIAN POKER',
          Description:
            'Play poker against the house in this exciting Asian variation. One of the best poker games against the dealer.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '602',
          category: 'Poker',
          popularity: 82,
        },
        {
          Name: 'ANDAR BAHAR',
          Description:
            'A traditional Indian card game using a standard 52-card deck. Place your bets on Andar or Bahar and watch the excitement.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '603',
          category: 'Traditional',
          popularity: 78,
        },
        {
          Name: "TEXAS HOLD'EM",
          Description:
            "The world's most popular poker game. Use your hole cards with community cards to make the best five-card hand.",
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '604',
          category: 'Poker',
          popularity: 92,
        },
        {
          Name: 'DRAGON TIGER',
          Description:
            'Fast-paced action game played with 8 decks. Simple rules, exciting gameplay, and quick results.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '605',
          category: 'Card Games',
          popularity: 85,
        },
        {
          Name: 'LUCKY 7',
          Description:
            'Test your luck! Guess if the card will be higher, lower, or exactly 7. Simple gameplay with exciting rewards.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '606',
          category: 'Specialty',
          popularity: 72,
        },
        {
          Name: '3 CARD POKER',
          Description:
            'Quick and exciting poker variant. Play your three cards against the dealer in this fast-paced game.',
          Img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWgV1q3F1XOa6CXfzIXjHK73N3BP3eruhKxQ&s',
          ApiNum: '607',
          category: 'Poker',
          popularity: 80,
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

  renderGameCard = ({ item, index }: { item: Game; index: number }) => {
    const inputRange = [-1, 0, index * 200, (index + 2) * 200];
    const scale = this.state.scrollY.interpolate({
      inputRange,
      outputRange: [1, 1, 1, 0.8],
      extrapolate: 'clamp',
    });

    const opacity = this.state.scrollY.interpolate({
      inputRange,
      outputRange: [1, 1, 1, 0.6],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        style={[
          styles.gameCard,
          {
            transform: [{ scale }],
            opacity,
          },
        ]}
      >
        <View style={styles.cardContent}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.Img }}
              style={styles.gameImage}
              resizeMode="cover"
            />
            <View style={styles.popularityBadge}>
              <Text style={styles.popularityText}>{item.popularity}%</Text>
            </View>
            {item.category && (
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
            )}
          </View>

          <View style={styles.gameInfo}>
            <Text style={styles.gameName}>{item.Name}</Text>
            <Text style={styles.gameDescription} numberOfLines={3}>
              {item.Description}
            </Text>

            <View style={styles.actionContainer}>
              <TouchableOpacity
                style={styles.playButton}
                onPress={async () => {
                  this.setState({ isLoading: true });
                  try {
                    const MID = await AsyncStorage.getItem('MID');
                    this.props.navigation.navigate('SinglePageDetailsScreen', {
                      PlayerID: MID as string,
                      Page: item.ApiNum,
                      back: 'T',
                    });
                  } catch (error) {
                    this.showMessageDialog('error', 'Failed to load game');
                  } finally {
                    this.setState({ isLoading: false });
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.playButtonText}>View More</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.infoButton}
                onPress={() => {
                  this.showMessageDialog('info', item.Description);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.infoButtonText}>INFO</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  renderHeader = () => {
    const headerOpacity = this.state.scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: [1, 0.9],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <Text style={styles.headerTitle}>Gaming Arena</Text>
        <Text style={styles.headerSubtitle}>
          Choose your favorite game and start winning!
        </Text>
      </Animated.View>
    );
  };

  render(): React.ReactNode {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          backgroundColor={ColorFirst}
          barStyle={Platform.OS === 'ios' ? 'dark-content' : 'light-content'}
        />

        <View style={styles.container}>
          {this.renderHeader()}

          <Animated.FlatList
            data={this.state.Games}
            renderItem={this.renderGameCard}
            keyExtractor={item => item.ApiNum}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: this.state.scrollY } } }],
              { useNativeDriver: true },
            )}
            scrollEventThrottle={16}
          />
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
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 25,
    backgroundColor: ColorFirst,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: MainFont,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    fontFamily: MainFont,
    textAlign: 'center',
    opacity: 0.9,
    marginTop: 5,
  },
  listContainer: {
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 30,
  },
  gameCard: {
    marginBottom: 20,
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 15,
  },
  imageContainer: {
    position: 'relative',
  },
  gameImage: {
    width: 120,
    height: 120,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
  },
  popularityBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: ColorFour,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  popularityText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: MainFont,
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  categoryText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: MainFont,
  },
  gameInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'space-between',
  },
  gameName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    fontFamily: MainFont,
    marginBottom: 8,
  },
  gameDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    fontFamily: MainFont,
    lineHeight: 20,
    flex: 1,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  playButton: {
    backgroundColor: ColorFirst,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: ColorFirst,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    flex: 1,
    marginRight: 10,
  },
  playButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  infoButton: {
    borderColor: ColorFirst,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoButtonText: {
    color: 'black',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: MainFont,
  },
});

export default GamingScreen;
