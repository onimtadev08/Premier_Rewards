import React, { useCallback, useState, useEffect } from 'react';
import {
  Text,
  View,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import Animated, {
  interpolate,
  useAnimatedStyle,
  runOnJS,
  useSharedValue,
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MainFont } from '../data/data';

const { width: screenWidth } = Dimensions.get('window');

interface Card {
  Name: string;
  ImgUrl: string;
  Description: string;
}

interface CardComponentProps {
  cards: Card[];
  onCardChange: (index: number) => void;
  viewCardshow: boolean;
  onViewCardPress: () => void;
}

// Change this to show 2 cards on screen
const PAGE_WIDTH = screenWidth * 0.8; // Each card takes 80% of screen width
const CARD_SPACING = 20; // Space between cards

// Constants to avoid recreation on each render
const INPUT_RANGE = [-1, 0, 1];
const SCALE_RANGE = [0.65, 1, 0.65];
const OPACITY_RANGE = [0.7, 1, 0.7];

// Create a mapping for static images when LoginType is '0'
const getStaticImage = (imagePath: string) => {
  console.log('getStaticImage called with:', imagePath);

  // Try-catch to handle require errors gracefully
  try {
    const imageMap: { [key: string]: any } = {
      '../images/Cards/classic.png': require('../images/Cards/classic.png'),
      '../images/Cards/silver.png': require('../images/Cards/silver.png'),
      '../images/Cards/gold.png': require('../images/Cards/gold.png'),
      '../images/Cards/plat.png': require('../images/Cards/plat.png'),
      '../images/Cards/diamond.png': require('../images/Cards/diamond.png'),
      '../images/Cards/infinity.png': require('../images/Cards/infinity.png'),
    };

    const resolvedImage = imageMap[imagePath];
    if (resolvedImage) {
      console.log('Resolved image for', imagePath, '- Success');
      return resolvedImage;
    } else {
      console.warn('Image not found in map:', imagePath);
      return require('../images/Cards/classic.png');
    }
  } catch (error) {
    console.error('Error loading static image:', error, 'for path:', imagePath);
    // Return a fallback or null - you might want to show a placeholder
    return null;
  }
};

const CardComponent: React.FC<CardComponentProps> = ({
  cards,
  onCardChange,
  viewCardshow,
  onViewCardPress,
}) => {
  const [loginType, setLoginType] = useState<string | null>(null);

  useEffect(() => {
    const getLoginType = async () => {
      try {
        const type = await AsyncStorage.getItem('Method');
        console.log('LoginType retrieved:', type);
        setLoginType(type || '0'); // Default to '0' if null
      } catch (error) {
        console.error('Error getting LoginType:', error);
        setLoginType('0'); // fallback
      }
    };

    getLoginType();
  }, []);

  // Debug: Log cards data
  useEffect(() => {
    console.log('Cards data:', cards);
    console.log('LoginType:', loginType);
  }, [cards, loginType]);

  const renderCarouselItem = useCallback(
    ({
      item,
      index,
      animationValue,
    }: {
      item: Card;
      index: number;
      animationValue: Animated.SharedValue<number>;
    }) => {
      console.log(`Rendering card ${index}:`, item);
      return (
        <CustomCard
          item={item}
          index={index}
          animationValue={animationValue}
          viewCardshow={viewCardshow}
          onViewCardPress={onViewCardPress}
          loginType={loginType}
        />
      );
    },
    [viewCardshow, onViewCardPress, loginType],
  );

  const handleProgressChange = useCallback(
    (offsetProgress: number, absoluteProgress: number) => {
      try {
        runOnJS(onCardChange)(Math.round(absoluteProgress));
      } catch (error) {
        console.error('Error in handleProgressChange:', error);
      }
    },
    [onCardChange],
  );

  // Don't render carousel until we have loginType
  if (loginType === null) {
    return (
      <View style={componentStyles.carouselContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // Debug: Check if we have cards
  if (!cards || cards.length === 0) {
    return (
      <View style={componentStyles.carouselContainer}>
        <Text>No cards available</Text>
      </View>
    );
  }

  return (
    <View style={componentStyles.carouselContainer}>
      <Carousel
        loop={false}
        style={componentStyles.carousel}
        width={PAGE_WIDTH}
        height={260}
        data={cards}
        renderItem={renderCarouselItem}
        mode="parallax"
        modeConfig={{
          parallaxScrollingScale: 0.95,
          parallaxScrollingOffset: 80,
        }}
        onProgressChange={handleProgressChange}
        scrollAnimationDuration={800}
        windowSize={3}
        snapEnabled={true}
        defaultIndex={0}
        autoFillData={false}
      />
    </View>
  );
};

interface CustomCardProps {
  item: Card;
  index: number;
  animationValue: Animated.SharedValue<number>;
  viewCardshow: boolean;
  onViewCardPress: () => void;
  loginType: string | null;
}

const CustomCard: React.FC<CustomCardProps> = React.memo(
  ({ item, animationValue, onViewCardPress, loginType }) => {
    console.log('CustomCard rendering:', { item, loginType });

    const cardStyle = useAnimatedStyle(() => {
      try {
        const scale = interpolate(
          animationValue.value,
          INPUT_RANGE,
          SCALE_RANGE,
        );
        const opacity = interpolate(
          animationValue.value,
          INPUT_RANGE,
          OPACITY_RANGE,
        );

        return {
          transform: [{ scale }],
          opacity,
        };
      } catch (error) {
        console.error('Error in cardStyle animation:', error);
        return {
          transform: [{ scale: 1 }],
          opacity: 1,
        };
      }
    }, []);

    const handleViewCardPress = useCallback(() => {
      try {
        onViewCardPress();
      } catch (error) {
        console.error('Error in handleViewCardPress:', error);
      }
    }, [onViewCardPress]);

    // Debug the image source
    const imageSource =
      loginType === '0'
        ? getStaticImage(item.ImgUrl)
        : {
            uri: item.ImgUrl,
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          };

    console.log('Image source for card:', imageSource);

    return (
      <Animated.View style={[cardStyle, cardStyles.cardContainer]}>
        {loginType === '0' ? (
          (() => {
            const staticImageSource = getStaticImage(item.ImgUrl);

            if (staticImageSource) {
              return (
                <FastImage
                  source={staticImageSource}
                  resizeMode={FastImage.resizeMode.contain}
                  style={cardStyles.cardImage}
                  onLoad={() =>
                    console.log('Static image loaded:', item.ImgUrl)
                  }
                  onError={error =>
                    console.error('Static image error:', error, item.ImgUrl)
                  }
                />
              );
            } else {
              // Fallback to a placeholder or default image
              return (
                <View
                  style={[
                    cardStyles.cardImage,
                    cardStyles.placeholderContainer,
                  ]}
                >
                  <Text style={cardStyles.placeholderText}>
                    Image Not Found
                  </Text>
                  <Text style={cardStyles.placeholderSubtext}>{item.Name}</Text>
                </View>
              );
            }
          })()
        ) : (
          <FastImage
            source={{
              uri: item.ImgUrl,
              priority: FastImage.priority.high,
              cache: FastImage.cacheControl.immutable,
            }}
            resizeMode={FastImage.resizeMode.contain}
            style={cardStyles.cardImage}
            onLoad={() => console.log('Remote image loaded:', item.ImgUrl)}
            onError={error =>
              console.error('Remote image error:', error, item.ImgUrl)
            }
          />
        )}

        {loginType === '1' && (
          <TouchableOpacity
            style={cardStyles.viewCardButton}
            onPress={handleViewCardPress}
            activeOpacity={0.8}
          >
            <Text style={cardStyles.viewCardText}>{'VIEW \nE-CARD'}</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    );
  },
);

CustomCard.displayName = 'CustomCard';

const componentStyles = StyleSheet.create({
  carouselContainer: {
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carousel: {
    width: screenWidth,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const cardStyles = StyleSheet.create({
  cardContainer: {
    width: PAGE_WIDTH - CARD_SPACING,
    height: 240,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    marginHorizontal: CARD_SPACING / 4,
  },
  debugBackground: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(255, 0, 0, 0.1)', // Light red background to see card bounds
    borderRadius: 20,
    position: 'relative',
  },
  cardImage: {
    flex: 1,
    width: '100%',
    borderRadius: 20,
  },
  debugText: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    padding: 5,
    fontSize: 12,
    borderRadius: 5,
  },
  viewCardButton: {
    position: 'absolute',
    right: 40,
    top: '55%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 24,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  placeholderContainer: {
    flex: 1,
    width: '100%',
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  viewCardText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 'bold',
    lineHeight: 14,
    fontFamily: MainFont,
  },
});

export default CardComponent;
