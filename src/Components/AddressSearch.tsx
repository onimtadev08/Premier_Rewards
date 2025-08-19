/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  FlatList,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  Platform,
  StatusBar,
} from 'react-native';

import { GEOCodeResult, Predictions } from '../model/model';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAddressAutoComplete, getGeoCode } from '../api/MapApi';
import SingleLocationRow from './SingleLocationRow';
import CustomeTextInput from './CustomeTextInput';
import { ColorFirst, ColorFour, ColorSecond } from '../data/data';

const { width, height } = Dimensions.get('window');

interface myProps {
  onLocationSelect: (geoCodes: GEOCodeResult) => void;
  isPickupSelection: boolean;
  onBackPress: () => void;
  navigation?: any;
}

const AddressSearch: React.FC<myProps> = ({
  onLocationSelect,
  isPickupSelection,
  onBackPress,
}) => {
  const [searchLocation, setSearchLocation] = React.useState('');
  const [predictions, setPredictions] = React.useState<Predictions[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [isFocused, setIsFocused] = React.useState(false);
  const [recentLocations, setRecentLocations] = React.useState([]);

  // Animated values for smooth transitions
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const searchBarAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    loadRecentLocations();
  }, []);

  React.useEffect(() => {
    // Search bar focus animation
    Animated.timing(searchBarAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  const favoriteLocations = [
    {
      name: "Bally's Casino Colombo",
      description: '34 McCallum Rd, Colombo 01000, Sri Lanka',
      place_id: 'fav-ballys',
      lat: 6.9327,
      lng: 79.8431,
      type: 'favorites',
      icon: '📍',
    },
    {
      name: 'Colombo Bandaranaike International Airport',
      description: 'Bandaranaike International Airport, Katunayake, Sri Lanka',
      place_id: 'fav-airport',
      lat: 7.1802,
      lng: 79.8842,
      type: 'favorites',
      icon: '📍',
    },
    {
      name: 'Colombo Port City',
      description: 'Port City Colombo, Marine Drive, Colombo 02, Sri Lanka',
      place_id: 'fav-portcity',
      lat: 6.9319,
      lng: 79.8478,
      type: 'favorites',
      icon: '📍',
    },
  ];

  const loadRecentLocations = async () => {
    try {
      const storedLocations = await AsyncStorage.getItem('recentLocations');
      if (storedLocations) {
        const parsedLocations = JSON.parse(storedLocations);
        const sortedLocations = parsedLocations.sort((a, b) => {
          const getTimestamp = placeId => {
            if (placeId && placeId.startsWith('recent-')) {
              const timestamp = placeId.split('-')[1];
              return parseInt(timestamp) || 0;
            }
            return 0;
          };

          const timestampA = getTimestamp(a.place_id);
          const timestampB = getTimestamp(b.place_id);
          return timestampB - timestampA;
        });

        setRecentLocations(sortedLocations);
      }
    } catch (err) {
      console.error('Error loading recent locations:', err);
    }
  };

  const extractLocationName = address => {
    if (!address) return 'Unknown Location';
    const parts = address.split(',');
    if (parts.length > 0) {
      if (parts[0].trim().length < 3 && parts.length > 1) {
        return parts[1].trim();
      }
      return parts[0].trim();
    }
    return 'Location';
  };

  const addToRecentLocations = async location => {
    try {
      let locationName;
      let locationDescription;

      if (location.name && location.description) {
        locationName = location.name;
        locationDescription = location.description;
      } else {
        locationName =
          location.mainText || extractLocationName(location.formatted_address);
        locationDescription = location.formatted_address;
      }

      const timestamp = Date.now();
      const newRecentLocation = {
        name: locationName,
        description: locationDescription,
        place_id: `recent-${timestamp}`,
        lat: location.geometry ? location.geometry.location.lat : location.lat,
        lng: location.geometry ? location.geometry.location.lng : location.lng,
        timestamp: timestamp,
        icon: '📍',
      };

      setRecentLocations(prevRecentLocations => {
        const filteredPrevious = prevRecentLocations.filter(
          prev =>
            !(
              prev.lat === newRecentLocation.lat &&
              prev.lng === newRecentLocation.lng
            ),
        );

        const newRecents = [newRecentLocation, ...filteredPrevious].slice(0, 5);

        AsyncStorage.setItem(
          'recentLocations',
          JSON.stringify(newRecents),
        ).catch(err => {
          console.error('Error saving recent locations:', err);
        });

        return newRecents;
      });
    } catch (err) {
      console.error('Error saving recent location:', err);
    }
  };

  const onHandleChange = async (text: string) => {
    setSearchLocation(text);

    if (text.trim().length < 3) {
      setPredictions([]);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await getAddressAutoComplete(text);
      setPredictions(response.predictions || []);
    } catch (err) {
      console.error('Error fetching address suggestions:', err);
      setError('Failed to load address suggestions. Please try again.');
      setPredictions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationSelect = async (
    placeId: string,
    description: string,
    mainText?: string,
  ) => {
    setIsLoading(true);
    try {
      const response = await getGeoCode(placeId);

      if (!isPickupSelection) {
        response.mainText = mainText;
        await addToRecentLocations(response);
      }

      onLocationSelect(response);
    } catch (err) {
      console.error('Error getting location details:', err);
      setError('Failed to get location details. Please try another location.');
    } finally {
      setIsLoading(false);
    }
  };

  const getCombinedData = () => {
    const showSavedLocations = searchLocation.trim().length < 3;

    if (showSavedLocations) {
      const combinedData = [];

      if (favoriteLocations.length > 0) {
        combinedData.push({
          id: 'favorites-header',
          type: 'header',
          title: 'Favorites',
          icon: '⭐',
        });
        favoriteLocations.forEach(location => {
          combinedData.push({ ...location, type: 'location' });
        });
      }

      if (recentLocations.length > 0) {
        combinedData.push({
          id: 'recent-header',
          type: 'header',
          title: 'Recent',
          icon: '🕒',
        });
        recentLocations.forEach(location => {
          combinedData.push({ ...location, type: 'location' });
        });
      } else {
        combinedData.push({
          id: 'no-recent',
          type: 'empty',
          message: 'No recent locations yet.',
          subMessage: 'Your recent searches will appear here',
        });
      }

      return combinedData;
    } else {
      return predictions.map(prediction => ({
        ...prediction,
        type: 'location',
        icon: '📍',
      }));
    }
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    if (item.type === 'header') {
      return (
        <Animated.View
          style={[
            styles.sectionHeader,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.sectionHeaderIcon}>{item.icon}</Text>
          <Text style={styles.sectionTitle}>{item.title}</Text>
        </Animated.View>
      );
    }

    if (item.type === 'empty') {
      return (
        <Animated.View
          style={[
            styles.emptyState,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.emptyStateIcon}>📍</Text>
          <Text style={styles.emptyStateMessage}>{item.message}</Text>
          <Text style={styles.emptyStateSubMessage}>{item.subMessage}</Text>
        </Animated.View>
      );
    }

    if (item.type === 'location') {
      const isFavorite = item.place_id?.startsWith('fav-');
      const isRecent = item.place_id?.startsWith('recent-');

      const mainLocationTitle =
        isFavorite || isRecent
          ? item.name
          : item.structured_formatting?.main_text || item.description;

      return (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [
              {
                translateY: slideAnim.interpolate({
                  inputRange: [0, 50],
                  outputRange: [0, 50 + index * 10],
                }),
              },
            ],
          }}
        >
          <TouchableOpacity
            style={[
              styles.locationItem,
              isFavorite && styles.favoriteLocationItem,
              isRecent && styles.recentLocationItem,
            ]}
            onPress={() => {
              if (isFavorite || isRecent) {
                const locationObject: GEOCodeResult = {
                  mainText: item.name || 'Location',
                  formatted_address: item.description,
                  address_components: [{}],
                  adr_address: '',
                  icon: '',
                  icon_background_color: '',
                  icon_mask_base_uri: '',
                  geometry: {
                    location: { lat: item.lat, lng: item.lng },
                    viewport: {
                      northeast: { lat: item.lat, lng: item.lng },
                      southwest: { lat: item.lat, lng: item.lng },
                    },
                  },
                  name: '',
                  photos: [],
                  place_id: '',
                  reference: '',
                  types: [],
                  url: '',
                  utc_offset: 0,
                  vicinity: '',
                };

                if (!isPickupSelection) {
                  addToRecentLocations(item);
                }

                onLocationSelect(locationObject);
              } else {
                handleLocationSelect(
                  item.place_id || '',
                  item.description || '',
                  mainLocationTitle,
                );
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.locationIcon}>
              <Text style={styles.locationIconText}>{item.icon || '📍'}</Text>
            </View>
            <View style={styles.locationContent}>
              <Text
                style={[
                  styles.locationTitle,
                  isFavorite && styles.favoriteLocationTitle,
                  isRecent && styles.recentLocationTitle,
                ]}
                numberOfLines={1}
              >
                {mainLocationTitle}
              </Text>
              <Text style={styles.locationDescription} numberOfLines={2}>
                {item.description || ''}
              </Text>
            </View>
            {/* {(isFavorite || isRecent) && (
              <View style={styles.locationBadge}>
                <Text style={styles.locationBadgeText}>
                  {isFavorite ? '⭐' : '🕒'}
                </Text>
              </View>
            )} */}
          </TouchableOpacity>
        </Animated.View>
      );
    }

    return null;
  };

  const showSavedLocations = searchLocation.trim().length < 3;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isPickupSelection ? 'Pickup Location' : 'Drop Location'}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Search Bar */}
        <Animated.View
          style={[
            styles.searchBarContainer,
            {
              borderColor: searchBarAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['#e0e0e0', '#4CAF50'],
              }),
              shadowOpacity: searchBarAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.1, 0.2],
              }),
            },
          ]}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <CustomeTextInput
            containerStyle={styles.searchInput}
            placeholder={isPickupSelection ? 'Where from?' : 'Where to?'}
            placeholderTextColor={'#999'}
            contextMenuHidden={true}
            onChangeText={onHandleChange}
            value={searchLocation}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          {searchLocation.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchLocation('');
                setPredictions([]);
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Error Message */}
        {error ? (
          <Animated.View style={[styles.errorContainer, { opacity: fadeAnim }]}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </Animated.View>
        ) : null}

        {/* Loading Indicator */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#4CAF50" />
            <Text style={styles.loadingText}>Finding locations...</Text>
          </View>
        )}

        {/* Results List */}
        <View style={styles.listContainer}>
          <FlatList
            data={getCombinedData()}
            keyExtractor={(item, index) =>
              item.id || item.place_id || index.toString()
            }
            renderItem={renderItem}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              !showSavedLocations &&
              searchLocation.trim().length > 2 &&
              !isLoading &&
              !error ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateIcon}>🔍</Text>
                  <Text style={styles.emptyStateMessage}>
                    No locations found
                  </Text>
                  <Text style={styles.emptyStateSubMessage}>
                    Try a different search term
                  </Text>
                </View>
              ) : null
            }
          />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1a1a2e',
    zIndex: 9999,
    elevation: 9999,
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: ColorFirst,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    paddingHorizontal: 15,
    backgroundColor: '#ffffff',
    borderRadius: 25,
    borderWidth: 2,
    minHeight: 50,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  clearButtonText: {
    color: '#666',
    fontSize: 12,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    backgroundColor: '#ffebee',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },
  loadingText: {
    marginLeft: 10,
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
    marginTop: 10,
  },
  listContent: {
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  sectionHeaderIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  favoriteLocationItem: {
    backgroundColor: ColorFour,
  },
  recentLocationItem: {
    backgroundColor: '#ccc',
  },
  locationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  locationIconText: {
    fontSize: 16,
  },
  locationContent: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  favoriteLocationTitle: {
    color: '#000',
  },
  recentLocationTitle: {
    color: '#000',
  },
  locationDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  locationBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e8f5e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationBadgeText: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateMessage: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default React.memo(AddressSearch);
