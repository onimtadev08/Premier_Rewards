/* eslint-disable react/self-closing-comp */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import React, { Component, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Image,
  StatusBar,
  Platform,
  RefreshControl,
  Animated,
  PanGestureHandler,
  State as GestureState,
  ScrollView,
} from 'react-native';

import {
  ColorFirst,
  ColorFour,
  ColorSecond,
  ColorTherd,
  MainFont,
  mainHeight,
  mainMargin,
} from '../../data/data.tsx';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchRides } from './api/TaxiBookingApi.tsx';
import { getDirections, getDistanceAndDuration } from '../../api/MapApi.tsx';
import {
  BookingState,
  CommonRequestPayload,
  Rows,
} from '../../model/model.tsx';

import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import MessageBox from '../../Components/MessageBox.tsx';
import FastImage from 'react-native-fast-image';
import { ActivityProps } from '../../Components/Navigation.tsx';

interface State {
  bookings: BookingState[];
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  refreshing: boolean;
  selectedFilter: 'all' | 'ongoing' | 'completed' | 'cancelled';
  searchQuery: string;
  showFilters: boolean;
}

interface Props {
  navigation: any;
  route: any;
}

// Enhanced Status Badge Component
const StatusBadge = memo(({ status }: { status: string }) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return {
          color: '#10B981',
          icon: 'car',
          iconStyle: 'solid',
          bgColor: '#D1FAE5',
          textColor: '#065F46',
        };
      case 'Completed':
      case 'Finished':
        return {
          color: '#3B82F6',
          icon: 'circle-check',
          iconStyle: 'solid',
          bgColor: '#DBEAFE',
          textColor: '#1E40AF',
        };
      case 'Cancelled':
        return {
          color: '#EF4444',
          icon: 'circle-xmark',
          iconStyle: 'solid',
          bgColor: '#FEE2E2',
          textColor: '#991B1B',
        };
      case 'Allocated':
        return {
          color: '#F59E0B',
          icon: 'map-pin',
          iconStyle: 'solid',
          bgColor: '#FEF3C7',
          textColor: '#92400E',
        };
      default:
        return {
          color: '#6B7280',
          icon: 'clock',
          iconStyle: 'regular',
          bgColor: '#F3F4F6',
          textColor: '#374151',
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <View style={[styles.statusBadge, { backgroundColor: ColorFour }]}>
      <FontAwesome6
        name={config.icon}
        size={12}
        iconStyle={config.iconStyle}
        color={config.textColor}
        style={styles.statusIcon}
      />
      <Text style={[styles.statusText, { color: config.textColor }]}>
        {status || 'Unknown'}
      </Text>
    </View>
  );
});

// Enhanced Filter Component
const FilterChips = memo(
  ({
    selectedFilter,
    onFilterChange,
    bookings,
  }: {
    selectedFilter: string;
    onFilterChange: (
      filter: 'all' | 'ongoing' | 'completed' | 'cancelled',
    ) => void;
    bookings: BookingState[];
  }) => {
    const getFilterCount = (filter: string) => {
      if (filter === 'all') return bookings.length;
      return bookings.filter(booking => {
        switch (filter) {
          case 'ongoing':
            return (
              booking.RideStatus === 'Ongoing' ||
              booking.RideStatus === 'Allocated'
            );
          case 'completed':
            return (
              booking.RideStatus === 'Finished' ||
              booking.RideStatus === 'Completed'
            );
          case 'cancelled':
            return booking.RideStatus === 'Cancelled';
          default:
            return true;
        }
      }).length;
    };

    const filters = [
      { key: 'all', label: 'All', icon: 'list', iconStyle: 'solid' },
      { key: 'ongoing', label: 'Active', icon: 'car', iconStyle: 'solid' },
      {
        key: 'completed',
        label: 'Done',
        icon: 'circle-check',
        iconStyle: 'solid',
      },
      {
        key: 'cancelled',
        label: 'Cancelled',
        icon: 'circle-xmark',
        iconStyle: 'solid',
      },
    ];

    return (
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {filters.map(filter => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipSelected,
              ]}
              onPress={() => onFilterChange(filter.key as any)}
              activeOpacity={0.7}
            >
              <FontAwesome6
                name={filter.icon}
                size={14}
                iconStyle={filter.iconStyle}
                color={selectedFilter === filter.key ? '#FFFFFF' : '#374151'}
                style={styles.filterIcon}
              />
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter.key && styles.filterTextSelected,
                ]}
              >
                {filter.label}
              </Text>
              <View
                style={[
                  styles.filterBadge,
                  selectedFilter === filter.key && styles.filterBadgeSelected,
                ]}
              >
                <Text
                  style={[
                    styles.filterBadgeText,
                    selectedFilter === filter.key &&
                      styles.filterBadgeTextSelected,
                  ]}
                >
                  {getFilterCount(filter.key)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  },
);

// Enhanced Timeline Component
const Timeline = memo(
  ({
    fromAddress,
    toAddress,
    scheduleDate,
    scheduleTime,
  }: {
    fromAddress?: string;
    toAddress?: string;
    scheduleDate?: string;
    scheduleTime?: string;
  }) => (
    <View style={styles.timelineContainer}>
      {fromAddress && (
        <>
          <View style={styles.timelineRow}>
            <View
              style={[styles.timelineDot, { backgroundColor: '#10B981' }]}
            />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Pickup Location</Text>
              <Text style={styles.timelineAddress} numberOfLines={2}>
                {fromAddress}
              </Text>
            </View>
          </View>
          <View style={styles.timelineLine} />
        </>
      )}

      <View style={styles.timelineRow}>
        <View style={[styles.timelineDot, { backgroundColor: '#EF4444' }]} />
        <View style={styles.timelineContent}>
          <Text style={styles.timelineLabel}>Drop-off Location</Text>
          <Text style={styles.timelineAddress} numberOfLines={2}>
            {toAddress || 'Not specified'}
          </Text>
        </View>
      </View>

      {(scheduleDate || scheduleTime) && (
        <>
          <View style={styles.timelineLine} />
          <View style={styles.timelineRow}>
            <View
              style={[styles.timelineDot, { backgroundColor: '#F59E0B' }]}
            />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineLabel}>Scheduled Ride</Text>
              <Text style={styles.timelineAddress}>
                {scheduleDate && `Date: ${scheduleDate}`}
                {scheduleDate && scheduleTime && '\n'}
                {scheduleTime && `Time: ${scheduleTime}`}
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  ),
);

// Enhanced Trip Info Component
const TripInfo = memo(
  ({
    distance,
    duration,
    fare,
  }: {
    distance?: string;
    duration?: string;
    fare?: string;
  }) => (
    <View style={styles.tripInfoContainer}>
      {distance && (
        <View style={styles.tripInfoItem}>
          <FontAwesome6
            name="route"
            size={16}
            iconStyle="solid"
            color="#6B7280"
          />
          <Text style={styles.tripInfoLabel}>Distance</Text>
          <Text style={styles.tripInfoValue}>{distance}</Text>
        </View>
      )}
      {duration && (
        <View style={styles.tripInfoItem}>
          <FontAwesome6 name="clock" size={16} color="#6B7280" />
          <Text style={styles.tripInfoLabel}>Duration</Text>
          <Text style={styles.tripInfoValue}>{duration}</Text>
        </View>
      )}
      {fare && (
        <View style={styles.tripInfoItem}>
          <FontAwesome6
            name="money-bill"
            iconStyle="solid"
            size={16}
            color="#6B7280"
          />
          <Text style={styles.tripInfoLabel}>Fare</Text>
          <Text style={styles.tripInfoValue}>{fare}</Text>
        </View>
      )}
    </View>
  ),
);

// Enhanced Small Booking Card
const SmallBookingCard = memo(
  ({
    item,
    onPress,
  }: {
    item: BookingState;
    onPress: (item: BookingState) => void;
  }) => {
    const animatedValue = new Animated.Value(0);

    const handlePressIn = () => {
      Animated.spring(animatedValue, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(animatedValue, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    };

    const scale = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0.95],
    });

    return (
      <Animated.View style={[styles.smallCard, { transform: [{ scale }] }]}>
        <TouchableOpacity
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => onPress(item)}
          activeOpacity={1}
          style={styles.cardTouchable}
        >
          {/* Icon Container */}
          <View style={styles.smallCardIcon}>
            <FontAwesome6
              name="car"
              size={24}
              iconStyle="solid"
              color="#FFFFFF"
            />
          </View>

          {/* Content */}
          <View style={styles.smallCardContent}>
            <View style={styles.smallCardHeader}>
              <StatusBadge status={item.RideStatus || 'Unknown'} />
              <Text style={styles.smallCardDate}>
                {item.Insert_Date
                  ? new Date(item.Insert_Date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  : ''}
              </Text>
            </View>

            <Text style={styles.smallCardLocation} numberOfLines={1}>
              {item.ToAddress || 'Destination not specified'}
            </Text>

            {item.RideStatus !== 'Cancelled' &&
              (item.Distance || item.Duration) && (
                <View style={styles.smallCardInfo}>
                  {item.Distance && (
                    <Text style={styles.smallCardInfoText}>
                      {item.Distance}
                    </Text>
                  )}
                  {item.Duration && (
                    <Text style={styles.smallCardInfoText}>
                      • {item.Duration}
                    </Text>
                  )}
                </View>
              )}

            {item.RideStatus === 'Cancelled' && item.CancelReson && (
              <Text style={styles.cancelReason} numberOfLines={1}>
                Cancelled: {item.CancelReson}
              </Text>
            )}
          </View>

          {/* Arrow */}
          <FontAwesome6
            name="chevron-right"
            size={16}
            iconStyle="solid"
            color="#6B7280"
          />
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

// Enhanced Large Booking Card
const LargeBookingCard = memo(
  ({
    item,
    onPress,
    onDirectionsLoad,
  }: {
    item: BookingState;
    onPress: (item: BookingState) => void;
    onDirectionsLoad: (rideId: string) => void;
  }) => {
    const mapRef = React.useRef<MapView>(null);
    const [mapReady, setMapReady] = React.useState(false);

    // Calculate initial region
    const initialRegion = React.useMemo(() => {
      if (
        item.FromAddress &&
        item.FromLatitude &&
        item.FromLongitude &&
        item.ToLatitude &&
        item.ToLongitude
      ) {
        const midLat =
          (Number(item.FromLatitude) + Number(item.ToLatitude)) / 2;
        const midLng =
          (Number(item.FromLongitude) + Number(item.ToLongitude)) / 2;
        const latDelta =
          Math.abs(Number(item.FromLatitude) - Number(item.ToLatitude)) * 1.5;
        const lngDelta =
          Math.abs(Number(item.FromLongitude) - Number(item.ToLongitude)) * 1.5;

        return {
          latitude: midLat,
          longitude: midLng,
          latitudeDelta: Math.max(latDelta, 0.01),
          longitudeDelta: Math.max(lngDelta, 0.01),
        };
      }

      if (item.ToLatitude && item.ToLongitude) {
        return {
          latitude: Number(item.ToLatitude),
          longitude: Number(item.ToLongitude),
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
      }

      return {
        latitude: 0,
        longitude: 0,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }, [item]);

    const handleMapReady = React.useCallback(() => {
      setMapReady(true);

      if (
        item.FromAddress &&
        !item.directions &&
        !item.isLoadingDirections &&
        item.RideID
      ) {
        onDirectionsLoad(item.RideID);
      }

      if (mapRef.current) {
        setTimeout(() => {
          if (item.directions && item.directions.length > 0) {
            mapRef.current?.fitToCoordinates(item.directions, {
              edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
              animated: true,
            });
          } else if (
            item.FromAddress &&
            item.FromLatitude &&
            item.FromLongitude &&
            item.ToLatitude &&
            item.ToLongitude
          ) {
            const coordinates = [
              {
                latitude: Number(item.FromLatitude),
                longitude: Number(item.FromLongitude),
              },
              {
                latitude: Number(item.ToLatitude),
                longitude: Number(item.ToLongitude),
              },
            ];
            mapRef.current?.fitToCoordinates(coordinates, {
              edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
              animated: true,
            });
          }
        }, 100);
      }
    }, [item, onDirectionsLoad]);

    return (
      <View style={styles.largeCard}>
        {/* Map Container */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            showsCompass={false}
            showsMyLocationButton={false}
            showsUserLocation={false}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            mapType="standard"
            userInterfaceStyle="light"
            initialRegion={initialRegion}
            onMapReady={handleMapReady}
          >
            {/* Pickup Marker */}
            {item.FromAddress && item.FromLatitude && item.FromLongitude && (
              <Marker
                coordinate={{
                  latitude: Number(item.FromLatitude),
                  longitude: Number(item.FromLongitude),
                }}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={styles.customMarker}>
                  <FontAwesome6 name="circle-dot" size={20} color="#10B981" />
                </View>
              </Marker>
            )}

            {/* Drop Marker */}
            {item.ToLatitude && item.ToLongitude && (
              <Marker
                coordinate={{
                  latitude: Number(item.ToLatitude),
                  longitude: Number(item.ToLongitude),
                }}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={styles.customMarker}>
                  <FontAwesome6
                    name="location-dot"
                    iconStyle="solid"
                    size={20}
                    color="#EF4444"
                  />
                </View>
              </Marker>
            )}

            {/* Route */}
            {item.FromAddress &&
              item.FromLatitude &&
              item.FromLongitude &&
              item.ToLatitude &&
              item.ToLongitude && (
                <Polyline
                  coordinates={item.directions ?? []}
                  strokeWidth={4}
                  strokeColor="#000"
                  lineDashPattern={item.directions ? undefined : [10, 10]}
                />
              )}
          </MapView>

          {/* Loading Overlay */}
          {item.isLoadingDirections && (
            <View style={styles.loadingOverlay}>
              <Text style={styles.loadingText}>Loading route...</Text>
            </View>
          )}

          {/* Map Overlay Info */}
          <View style={styles.mapOverlay}>
            <StatusBadge status={item.RideStatus || 'Unknown'} />
            <Text style={styles.mapOverlayDate}>
              {item.Insert_Date
                ? new Date(item.Insert_Date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : ''}
            </Text>
          </View>
        </View>

        {/* Card Content */}
        <View style={styles.largeCardContent}>
          <Timeline
            fromAddress={item.FromAddress}
            toAddress={item.ToAddress}
            scheduleDate={item.ScheduleDate}
            scheduleTime={item.ScheduleTime}
          />

          {item.RideStatus === 'Cancelled' && item.CancelReson && (
            <View style={styles.cancelReasonContainer}>
              <FontAwesome6
                name="triangle-exclamation"
                size={16}
                color="#EF4444"
                iconStyle="solid"
              />
              <Text style={styles.cancelReasonText}>
                Cancelled: {item.CancelReson}
              </Text>
            </View>
          )}

          {item.RideStatus !== 'Cancelled' &&
            (item.Distance || item.Duration) && (
              <TripInfo
                distance={item.Distance}
                duration={item.Duration}
                fare={item.Fare}
              />
            )}

          {/* Action Button */}
          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={() => onPress(item)}
            activeOpacity={0.8}
          >
            <Text style={styles.viewDetailsButtonText}>View Details</Text>
            <FontAwesome6
              name="arrow-right"
              size={16}
              iconStyle="solid"
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

class ActivityScreen extends React.Component<ActivityProps, State> {
  navigation: any;
  unsubscribe: any;

  constructor(props: ActivityProps) {
    super(props);
    this.state = {
      bookings: [],
      showMessage: false,
      messageType: 'info',
      messageText: '',
      refreshing: false,
      selectedFilter: 'all',
      searchQuery: '',
      showFilters: false,
    };
  }

  componentDidMount() {
    this.getRideData();
    const unsubscribe = this.props.navigation.addListener('focus', () => {
      this.getRideData();
    });
    this.unsubscribe = unsubscribe;
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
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

  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  handleMessagePress = () => {
    this.hideMessage();
  };

  async getRideData(isRefreshing = false) {
    try {
      if (isRefreshing) {
        this.setState({ refreshing: true });
      }

      const MID = await AsyncStorage.getItem('MID');

      if (!MID) {
        this.setState({
          showMessage: true,
          messageType: 'error',
          messageText: 'Member ID not found. Please login again.',
          refreshing: false,
        });
        return;
      }

      const result = await fetchRides(MID);

      if (result && result.Status) {
        if (result.data && Array.isArray(result.data)) {
          this.setState({
            bookings: result.data,
            refreshing: false,
          });
          this.loadDirectionsForAllBookings(result.data);
        } else {
          this.setState({
            bookings: [],
            refreshing: false,
            showMessage: true,
            messageType: 'info',
            messageText: 'No ride history found',
          });
        }
      } else {
        this.setState({
          showMessage: true,
          messageType: 'error',
          messageText: result?.message || 'Failed to fetch ride data',
          refreshing: false,
          bookings: [],
        });
      }
    } catch (error) {
      this.setState({
        showMessage: true,
        messageType: 'error',
        messageText: 'Server Connection error',
        refreshing: false,
        bookings: [],
      });
    }
  }

  loadDirectionsForAllBookings = async (bookings: BookingState[]) => {
    const bookingsNeedingDirections = bookings.filter(
      booking =>
        booking.FromLatitude &&
        booking.FromLongitude &&
        booking.ToLatitude &&
        booking.ToLongitude &&
        booking.RideID &&
        !booking.directions &&
        !booking.isLoadingDirections,
    );

    for (let i = 0; i < bookingsNeedingDirections.length; i++) {
      const booking = bookingsNeedingDirections[i];

      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      if (booking.RideID) {
        this.loadDirectionsForBooking(booking.RideID);
      }
    }
  };

  onRefresh = () => {
    this.getRideData(true);
  };

  loadDirectionsForBooking = async (rideId: string) => {
    const { bookings } = this.state;
    const bookingIndex = bookings.findIndex(
      booking => booking.RideID === rideId,
    );

    if (bookingIndex === -1) return;

    const booking = bookings[bookingIndex];

    if (
      !booking.FromLatitude ||
      !booking.ToLatitude ||
      !booking.FromLongitude ||
      !booking.ToLongitude
    )
      return;

    const updatedBookings = [...bookings];
    updatedBookings[bookingIndex] = {
      ...booking,
      isLoadingDirections: true,
    };
    this.setState({ bookings: updatedBookings });

    try {
      const directionPayload: CommonRequestPayload = {
        origins: {
          lat: Number(booking.FromLatitude),
          lng: Number(booking.FromLongitude),
        },
        destination: {
          lat: Number(booking.ToLatitude),
          lng: Number(booking.ToLongitude),
        },
      };

      const directions = await getDirections(directionPayload);

      const finalUpdatedBookings = [...this.state.bookings];
      const currentBookingIndex = finalUpdatedBookings.findIndex(
        b => b.RideID === rideId,
      );

      if (currentBookingIndex !== -1) {
        finalUpdatedBookings[currentBookingIndex] = {
          ...finalUpdatedBookings[currentBookingIndex],
          directions: directions,
          isLoadingDirections: false,
        };
        this.setState({ bookings: finalUpdatedBookings });
      }

      try {
        const distanceData: Rows[] = await getDistanceAndDuration(
          directionPayload,
        );

        if (
          distanceData &&
          distanceData.length > 0 &&
          distanceData[0].elements &&
          distanceData[0].elements.length > 0 &&
          distanceData[0].elements[0].distance &&
          distanceData[0].elements[0].duration
        ) {
          const finalBookings = [...this.state.bookings];
          const bookingIdx = finalBookings.findIndex(b => b.RideID === rideId);

          if (bookingIdx !== -1) {
            finalBookings[bookingIdx] = {
              ...finalBookings[bookingIdx],
              Distance: distanceData[0].elements[0].distance.text,
              Duration: distanceData[0].elements[0].duration.text,
            };
            this.setState({ bookings: finalBookings });
          }
        }
      } catch (distanceError) {
        console.error('Error getting distance for booking:', distanceError);
      }
    } catch (error) {
      console.error('Error getting directions for booking:', error);

      const errorBookings = [...this.state.bookings];
      const errorBookingIndex = errorBookings.findIndex(
        b => b.RideID === rideId,
      );

      if (errorBookingIndex !== -1) {
        errorBookings[errorBookingIndex] = {
          ...errorBookings[errorBookingIndex],
          isLoadingDirections: false,
        };
        this.setState({ bookings: errorBookings });
      }
    }
  };

  handleViewPress = (item: BookingState) => {
    this.props.navigation.navigate('TaxiLoadingScreen', {
      rideID: item.RideID?.toString(),
    });
  };

  handleFilterChange = (
    filter: 'all' | 'ongoing' | 'completed' | 'cancelled',
  ) => {
    this.setState({ selectedFilter: filter });
  };

  getFilteredBookings = () => {
    const { bookings, selectedFilter } = this.state;

    if (selectedFilter === 'all') return bookings;

    return bookings.filter(booking => {
      switch (selectedFilter) {
        case 'ongoing':
          return (
            booking.RideStatus === 'Ongoing' ||
            booking.RideStatus === 'Allocated'
          );
        case 'completed':
          return (
            booking.RideStatus === 'Finished' ||
            booking.RideStatus === 'Completed'
          );
        case 'cancelled':
          return booking.RideStatus === 'Cancelled';
        default:
          return true;
      }
    });
  };

  renderBookingItem = ({
    item,
    index,
  }: {
    item: BookingState;
    index: number;
  }) => {
    if (index === 0) {
      return (
        <LargeBookingCard
          item={item}
          key={index}
          onPress={this.handleViewPress}
          onDirectionsLoad={this.loadDirectionsForBooking}
        />
      );
    }
    return (
      <SmallBookingCard
        item={item}
        key={index}
        onPress={this.handleViewPress}
      />
    );
  };

  keyExtractor = (item: BookingState) =>
    item.RideID || Math.random().toString();

  render() {
    const filteredBookings = this.getFilteredBookings();

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="#1F2937" barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Trip History</Text>
          <Text style={styles.headerSubtitle}>
            {filteredBookings.length}{' '}
            {filteredBookings.length === 1 ? 'trip' : 'trips'}
          </Text>
        </View>

        {/* Filters */}
        <FilterChips
          selectedFilter={this.state.selectedFilter}
          onFilterChange={this.handleFilterChange}
          bookings={this.state.bookings}
        />

        {/* Content */}
        <View style={styles.contentContainer}>
          {filteredBookings.length === 0 && !this.state.refreshing ? (
            <View style={styles.emptyState}>
              <FontAwesome6
                name="car"
                size={48}
                iconStyle="solid"
                color="#9CA3AF"
              />
              <Text style={styles.emptyStateTitle}>No trips found</Text>
              <Text style={styles.emptyStateSubtitle}>
                {this.state.selectedFilter === 'all'
                  ? "You haven't taken any trips yet"
                  : `No ${this.state.selectedFilter} trips found`}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredBookings}
              renderItem={this.renderBookingItem}
              keyExtractor={this.keyExtractor}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={this.state.refreshing}
                  onRefresh={this.onRefresh}
                  colors={['#3B82F6']}
                  tintColor="#3B82F6"
                  title="Pull to refresh..."
                  titleColor="#3B82F6"
                />
              }
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          )}
        </View>

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: ColorFour,
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingTop: Platform.OS === 'android' ? 20 : 0,
  },
  headerTitle: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
    fontFamily: MainFont,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '400',
  },
  filterContainer: {
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterScrollContent: {
    paddingHorizontal: 20,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipSelected: {
    backgroundColor: ColorFirst,
    borderColor: ColorFirst,
  },
  filterIcon: {
    marginRight: 6,
  },
  filterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
    marginRight: 8,
    fontFamily: MainFont,
  },
  filterTextSelected: {
    color: '#FFFFFF',
  },
  filterBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  filterBadgeTextSelected: {
    color: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  separator: {
    height: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  // Large Card Styles
  largeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 8,
  },
  mapContainer: {
    height: 200,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  mapOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mapOverlayDate: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  customMarker: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 30,
    height: 30,
  },
  largeCardContent: {
    padding: 20,
  },
  // Small Card Styles
  smallCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
  },
  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  smallCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ColorFirst,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  smallCardContent: {
    flex: 1,
    marginRight: 12,
  },
  smallCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  smallCardDate: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  smallCardLocation: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  smallCardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallCardInfoText: {
    fontSize: 12,
    color: '#6B7280',
    marginRight: 8,
  },
  cancelReason: {
    fontSize: 12,
    color: '#EF4444',
    fontStyle: 'italic',
  },
  // Status Badge Styles
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Timeline Styles
  timelineContainer: {
    marginBottom: 20,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 2,
    marginRight: 12,
  },
  timelineLine: {
    width: 2,
    height: 24,
    backgroundColor: '#E5E7EB',
    marginLeft: 5,
    marginVertical: 8,
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  timelineAddress: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  // Trip Info Styles
  tripInfoContainer: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  tripInfoItem: {
    flex: 1,
    alignItems: 'center',
  },
  tripInfoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 2,
  },
  tripInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  // Cancel Reason Styles
  cancelReasonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  cancelReasonText: {
    fontSize: 14,
    color: '#991B1B',
    marginLeft: 8,
    flex: 1,
  },
  // Action Button Styles
  viewDetailsButton: {
    backgroundColor: ColorFirst,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  viewDetailsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
    fontFamily: MainFont,
  },
});

export default React.memo(ActivityScreen);
