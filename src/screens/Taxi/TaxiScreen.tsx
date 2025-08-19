import React, { Component } from 'react';
import {
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  TouchableOpacity,
  Platform,
  StatusBar,
  Animated,
} from 'react-native';

import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import MaterialIcons from '@react-native-vector-icons/material-icons';

// Your existing imports...
import { CommonRequestPayload, RideType, Rows } from '../../model/model.tsx';
import { LocationPermissionStatus } from '../../utilitis/utilities.ts';
import { InteractionManager } from 'react-native';
import {
  getAddressFromCoordinates,
  getDirections,
  getDistanceAndDuration,
} from '../../api/MapApi.tsx';
import { rideRequest } from './api/TaxiBookingApi.tsx';
import AddressSearch from '../../Components/AddressSearch.tsx';
import Loader from '../../Components/Loader.tsx';
import MessageBox from '../../Components/MessageBox.tsx';
import MyDatePicker from '../../Components/MyDatePicker.tsx';
import TimePicker from '../../Components/TimePicker.tsx';
import { TaxiProps } from '../../Components/Navigation.tsx';
import { ColorFirst, MainFont } from '../../data/data.tsx';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT = SCREEN_HEIGHT * 0.5;

// Your existing interface
interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  showApiSuccsess: boolean;
  showApiSuccsessMsg: string;
  Messages: any[];
  latitude: number;
  longitude: number;
  myAddress: string;
  ShowAddressSearch: boolean;
  geoCodes: any;
  directions: any;
  dropLocation: string;
  distance: string;
  duration: string;
  isPickupSelection: boolean;
  mapReady: boolean;
  MemberID: string;
  openDatePicker: boolean;
  openTimePicker: boolean;
  sheduleDate: Date;
  sDate: string;
  sTime: string;
  sheduleTime: Date;
  isScheduled: boolean;
  bottomSheetAnimation: Animated.Value;
  cardAnimation: Animated.Value;
}

class TaxiScreen extends React.Component<TaxiProps, myStates> {
  navigation: any;
  scrollRef: React.RefObject<ScrollView | null>;
  mapRef: any;
  backHandler: any;

  constructor(props: TaxiProps) {
    super(props);
    this.scrollRef = React.createRef<ScrollView>();
    this.mapRef = React.createRef();
    this.state = {
      // Your existing state properties...
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      Messages: [],
      latitude: 0,
      longitude: 0,
      myAddress: '',
      ShowAddressSearch: false,
      geoCodes: null,
      directions: null,
      dropLocation: 'Where to?',
      distance: '',
      duration: '',
      isPickupSelection: false,
      mapReady: false,
      MemberID: '',
      openDatePicker: false,
      openTimePicker: false,
      sheduleDate: new Date(),
      sDate: '',
      sTime: '',
      sheduleTime: new Date(),
      isScheduled: false,
      bottomSheetAnimation: new Animated.Value(0),
      cardAnimation: new Animated.Value(0),
    };
  }

  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );
    this.navigation = this.props.navigation;

    AsyncStorage.getItem('MID').then(MID => {
      if (MID) {
        this.setState({ MemberID: MID });
      }
    });

    this.loadLocationFromStorage();
    this.animateBottomSheet();
  }

  componentWillUnmount() {
    this.backHandler.remove();
    if (this.mapRef && this.mapRef.current) {
      this.mapRef.current = null;
    }
  }

  animateBottomSheet = () => {
    Animated.parallel([
      Animated.spring(this.state.bottomSheetAnimation, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }),
      Animated.spring(this.state.cardAnimation, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }),
    ]).start();
  };

  getCurrentLocation() {
    this.setState({ isLoading: true });
    Geolocation.getCurrentPosition(
      position => {
        this.handleLocationSuccess(position);
      },
      error => {
        this.getFreshLocation();
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 60000,
      },
    );
  }
  getFreshLocation() {
    Geolocation.getCurrentPosition(
      position => {
        this.handleLocationSuccess(position);
      },
      error => {
        this.watchPosition();
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }

  watchPosition() {
    const watchId = Geolocation.watchPosition(
      position => {
        Geolocation.clearWatch(watchId);
        this.handleLocationSuccess(position);
      },
      error => {
        console.error('All location methods failed:', error.message);
        Geolocation.clearWatch(watchId);
        this.handleLocationError(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
        distanceFilter: 10,
      },
    );

    setTimeout(() => {
      Geolocation.clearWatch(watchId);
      if (this.state.isLoading) {
        this.handleLocationError({
          message: 'Unable to get location after multiple attempts',
        });
      }
    }, 20000);
  }

  handleLocationError(error: {
    code?: any;
    message?: string;
    PERMISSION_DENIED?: number;
    POSITION_UNAVAILABLE?: number;
    TIMEOUT?: number;
  }) {
    console.error('Location error:', error);
    this.setState({ isLoading: false });
    LocationPermissionStatus().then(() => {
      this.setState({
        showMessage: false,
        messageType: 'error',
        messageText:
          error.code === 3
            ? 'Location request timed out. Please check if location services are enabled and try again.'
            : error.code === 1
            ? 'Location access denied. Please enable location permissions in your device settings.'
            : error.code === 2
            ? 'Location unavailable. Please make sure GPS is enabled and try again.'
            : 'Could not get your location. Please check location settings and try again.',
      });
    });
  }

  addToRecentLocations = async (location: {
    name: any;
    address: any;
    lat: any;
    lng: any;
  }) => {
    try {
      let storedLocations = await AsyncStorage.getItem('recentLocations');
      let recentLocations = storedLocations ? JSON.parse(storedLocations) : [];

      const locationName =
        location.name || this.extractLocationName(location.address);

      const newRecentLocation = {
        name: locationName,
        description: location.address,
        place_id: `recent-${Date.now()}`,

        lat: location.lat,
        lng: location.lng,
      };

      const filteredRecents = recentLocations.filter(
        (item: { description: any }) =>
          item.description !== newRecentLocation.description,
      );

      let newRecents;
      if (filteredRecents.length >= 3) {
        newRecents = [
          filteredRecents[1],
          filteredRecents[2],
          newRecentLocation,
        ];
      } else if (filteredRecents.length === 2) {
        newRecents = [...filteredRecents, newRecentLocation];
      } else if (filteredRecents.length === 1) {
        newRecents = [...filteredRecents, newRecentLocation];
      } else {
        newRecents = [newRecentLocation];
      }

      await AsyncStorage.setItem('recentLocations', JSON.stringify(newRecents));
    } catch (err) {
      console.error('Error saving recent location:', err);
    }
  };

  extractLocationName = (address: string) => {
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

  // Keep all your existing methods here...
  // (loadLocationFromStorage, getFreshLocation, watchPosition, etc.)
  // I'm including the key ones for demonstration

  async loadLocationFromStorage() {
    this.setState({ isLoading: true });
    try {
      const storedLocation = await AsyncStorage.getItem('currentLocation');
      if (storedLocation) {
        const locationData = JSON.parse(storedLocation);
        this.setState(
          {
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            myAddress: locationData.address,
            isLoading: false,
          },
          () => {
            if (this.mapRef.current && this.state.mapReady) {
              setTimeout(() => {
                this.mapRef.current.animateToRegion(
                  {
                    latitude: this.state.latitude,
                    longitude: this.state.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  },
                  1000,
                );
              }, 500);
            }
          },
        );
      } else {
        this.getCurrentLocation();
      }
    } catch (error) {
      console.error('Error loading location from storage:', error);
      this.getCurrentLocation();
    }
  }

  handleLocationSuccess(position: { coords: any; timestamp?: number }) {
    this.setState(
      {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        isLoading: false,
      },
      async () => {
        if (this.mapRef.current && this.state.mapReady) {
          setTimeout(() => {
            this.mapRef.current.animateToRegion(
              {
                latitude: this.state.latitude,
                longitude: this.state.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              },
              1000,
            );
          }, 500);
        }

        try {
          const myAddress = await getAddressFromCoordinates({
            latitude: this.state.latitude,
            longitude: this.state.longitude,
          });
          this.setState({ myAddress: myAddress });
          if (this.state.geoCodes) {
            this.updateRouteDirections();
          }
        } catch (error) {
          console.error('Error getting address:', error);
          this.showMessageDialog(
            'error',
            'Got your location but failed to get address.',
          );
        }
      },
    );
  }

  updateRouteDirections() {
    if (!this.state.geoCodes) return;
    this.setState({ isLoading: true });

    const direction: CommonRequestPayload = {
      origins: {
        lat: this.state.latitude,
        lng: this.state.longitude,
      },
      destination: {
        lat: this.state.geoCodes.geometry.location.lat,
        lng: this.state.geoCodes.geometry.location.lng,
      },
    };

    getDirections(direction)
      .then(directions => {
        this.setState({ directions: directions, isLoading: false }, () => {
          getDistanceAndDuration(direction)
            .then((distance: Rows[]) => {
              if (
                distance &&
                distance.length > 0 &&
                distance[0].elements &&
                distance[0].elements.length > 0 &&
                distance[0].elements[0].distance &&
                distance[0].elements[0].duration
              ) {
                this.setState({
                  distance: distance[0].elements[0].distance.text,
                  duration: distance[0].elements[0].duration.text,
                });
              }
            })
            .catch(error => {
              console.error('Error getting distance: ', error);
              this.showMessageDialog(
                'error',
                'Error calculating route distance.',
              );
            });

          if (this.mapRef.current && this.state.mapReady) {
            setTimeout(() => {
              this.mapRef.current.fitToCoordinates(directions, {
                animated: true,
                edgePadding: {
                  top: 80,
                  right: 50,
                  bottom: BOTTOM_SHEET_HEIGHT + 50,
                  left: 50,
                },
              });
            }, 100);
          }
        });
      })
      .catch(error => {
        console.error('Error getting directions: ', error);
        this.setState({
          isLoading: false,
        });
        this.showMessageDialog(
          'error',
          'Could not get directions for your route.',
        );
      });
  }

  rideRequestHandel = async () => {
    this.setState({ isLoading: true });
    if (this.state.dropLocation === 'Where to?') {
      this.setState({ isLoading: false });
      this.showMessageDialog('info', 'Please select a drop location first.');
      return;
    }
    if (this.state.geoCodes) {
      const locationName =
        this.state.geoCodes.mainText ||
        this.extractLocationName(this.state.geoCodes.formatted_address);
      await this.addToRecentLocations({
        name: locationName,
        address: this.state.geoCodes.formatted_address,
        lat: this.state.geoCodes.geometry.location.lat,
        lng: this.state.geoCodes.geometry.location.lng,
      });
    }
    const currentLocationStr = await AsyncStorage.getItem('currentLocation');
    let currentLocationObj: {
      latitude?: number;
      longitude?: number;
      address?: string;
    } = {};
    if (currentLocationStr) {
      try {
        currentLocationObj = JSON.parse(currentLocationStr);
      } catch (e) {
        currentLocationObj = {};
      }
    }
    const ride: RideType = {
      MemberID: this.state.MemberID,
      Details: {
        Distance: this.state.distance,
        Time: this.state.duration,
        isLater: this.state.isScheduled,
        Schedule: {
          Time: this.state.sTime,
          Date: this.state.sDate,
        },
      },
      Location: {
        From: {
          Longitude: this.state.longitude.toString(),
          Latitude: this.state.latitude.toString(),
          Address: this.state.myAddress.toString(),
        },
        To: {
          Longitude: this.state.geoCodes.geometry.location.lng ?? ''.toString(),
          Latitude: this.state.geoCodes.geometry.location.lat ?? ''.toString(),
          Address: this.state.geoCodes.formatted_address ?? ''.toString(),
        },
        CurrentLocation: {
          Longitude: (currentLocationObj.longitude ?? '').toString(),
          Latitude: (currentLocationObj.latitude ?? '').toString(),
          Address: (currentLocationObj.address ?? '').toString(),
        },
      },
    };

    try {
      const result: any = await rideRequest(ride);

      if (result.success) {
        this.setState({ isLoading: false });
        AsyncStorage.setItem('RideID', result.RideID).then(() => {
          this.props.navigation.navigate('ActivityScreen');
        });
      } else {
        this.setState({
          isLoading: false,
          showMessage: true,
          messageType: 'error',
          messageText: 'Failed to save booking data. Please try again.',
        });
      }
    } catch (error) {
      console.error(error);
      this.setState({
        isLoading: false,
        showMessage: true,
        messageType: 'error',
        messageText: 'Error when booking . Please try again.',
      });
    }
  };

  handleBackPress = () => {
    if (this.state.ShowAddressSearch) {
      this.setState({ ShowAddressSearch: false });
      return true;
    }
    return false;
  };

  handleMapReady = () => {
    this.setState({ mapReady: true }, () => {
      InteractionManager.runAfterInteractions(() => {
        if (this.state.latitude !== 0 && this.state.longitude !== 0) {
          setTimeout(() => {
            this.mapRef.current?.animateToRegion(
              {
                latitude: this.state.latitude,
                longitude: this.state.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
              },
              1000,
            );
          }, 200);
        }
      });
    });
  };

  renderCustomMarker = (isPickup: boolean = true) => {
    return (
      <View style={styles.markerContainer}>
        <View
          style={[
            styles.markerOuter,
            { backgroundColor: isPickup ? '#2563EB' : '#DC2626' },
          ]}
        >
          <View style={styles.markerInner}>
            {isPickup ? (
              <FontAwesome6
                name="circle-dot"
                iconStyle="solid"
                color="white"
                size={12}
              />
            ) : (
              <FontAwesome6
                name="location-dot"
                iconStyle="solid"
                color="white"
                size={12}
              />
            )}
          </View>
        </View>
        <View
          style={[
            styles.markerShadow,
            { backgroundColor: isPickup ? '#2563EB' : '#DC2626' },
          ]}
        />
      </View>
    );
  };

  render(): React.ReactNode {
    const bottomSheetTransform = {
      transform: [
        {
          translateY: this.state.bottomSheetAnimation.interpolate({
            inputRange: [0, 1],
            outputRange: [BOTTOM_SHEET_HEIGHT, 0],
          }),
        },
      ],
    };

    const cardTransform = {
      transform: [
        {
          scale: this.state.cardAnimation.interpolate({
            inputRange: [0, 1],
            outputRange: [0.8, 1],
          }),
        },
      ],
    };

    return (
      <View style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Map Container */}
        <View style={styles.mapContainer}>
          {/* Route Info Overlay */}
          {this.state.distance && this.state.duration && (
            <View style={styles.routeInfoCard}>
              <View style={styles.routeIconContainer}>
                <FontAwesome6
                  name="route"
                  size={18}
                  color="black"
                  iconStyle="solid"
                />
              </View>
              <View style={styles.routeTextContainer}>
                <Text style={styles.routeDistance}>{this.state.distance}</Text>
                <Text style={styles.routeDuration}>{this.state.duration}</Text>
              </View>
            </View>
          )}

          {/* My Location Button */}

          <MapView
            ref={this.mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            showsCompass={false}
            showsUserLocation={false}
            onMapReady={this.handleMapReady}
            mapType="standard"
            moveOnMarkerPress={false}
            initialRegion={{
              latitude: this.state.latitude || 6.9271,
              longitude: this.state.longitude || 79.8612,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            {/* Route Polyline */}
            {this.state.directions && (
              <Polyline
                coordinates={this.state.directions}
                strokeWidth={4}
                strokeColor="#000"
                strokeColors={['#000']}
              />
            )}

            {/* Pickup Marker */}
            {this.state.latitude !== 0 && this.state.longitude !== 0 && (
              <Marker
                coordinate={{
                  latitude: parseFloat(this.state.latitude.toString()),
                  longitude: parseFloat(this.state.longitude.toString()),
                }}
                anchor={{ x: 0.5, y: 0.5 }}
                tracksViewChanges={false}
                zIndex={1000}
              >
                {this.renderCustomMarker(true)}
              </Marker>
            )}

            {/* Drop Marker */}
            {this.state.geoCodes?.geometry?.location && (
              <Marker
                coordinate={{
                  latitude: parseFloat(
                    this.state.geoCodes.geometry.location.lat.toString(),
                  ),
                  longitude: parseFloat(
                    this.state.geoCodes.geometry.location.lng.toString(),
                  ),
                }}
                anchor={{ x: 0.5, y: 0.5 }}
                tracksViewChanges={false}
                zIndex={1001}
              >
                {this.renderCustomMarker(false)}
              </Marker>
            )}
          </MapView>
        </View>

        {/* Enhanced Bottom Sheet */}
        <Animated.View style={[styles.bottomSheet, bottomSheetTransform]}>
          {/* Handle */}
          <View style={styles.handle} />
          <TouchableOpacity
            style={styles.locationButton}
            onPress={() => this.getCurrentLocation()}
            activeOpacity={0.8}
          >
            <FontAwesome6
              name="location-crosshairs"
              size={22}
              color="#000"
              iconStyle="solid"
            />
          </TouchableOpacity>

          {/* Main Card */}
          <Animated.View style={[styles.mainCard, cardTransform]}>
            {/* Schedule Info */}
            {this.state.sDate && this.state.sTime && (
              <View style={styles.scheduleCard}>
                <FontAwesome6 name="clock" size={16} color="#059669" />
                <Text style={styles.scheduleText}>
                  {this.state.sDate} at {this.state.sTime}
                </Text>
              </View>
            )}

            {/* Location Inputs */}
            <View style={styles.locationContainer}>
              {/* Pickup Section */}
              <TouchableOpacity
                style={styles.locationInput}
                onPress={() => {
                  this.setState({
                    ShowAddressSearch: true,
                    isPickupSelection: true,
                    directions: null,
                    distance: '',
                    duration: '',
                  });
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.locationDot, { backgroundColor: '#2563EB' }]}
                />
                <View style={styles.locationTextContainer}>
                  <Text style={styles.locationLabel}>From</Text>
                  <Text style={styles.locationAddress} numberOfLines={1}>
                    {this.state.myAddress || 'Fetching location...'}
                  </Text>
                </View>
                <FontAwesome6
                  name="plus"
                  size={16}
                  color="#6B7280"
                  iconStyle="solid"
                />
              </TouchableOpacity>

              {/* Connection Line */}
              <View style={styles.connectionLine} />

              {/* Drop Section */}
              <TouchableOpacity
                style={styles.locationInput}
                onPress={() => {
                  this.setState({
                    ShowAddressSearch: true,
                    isPickupSelection: false,
                    directions: null,
                    distance: '',
                    duration: '',
                  });
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.locationDot, { backgroundColor: '#DC2626' }]}
                />
                <View style={styles.locationTextContainer}>
                  <Text style={styles.locationLabel}>To</Text>
                  <Text
                    style={[
                      styles.locationAddress,
                      this.state.dropLocation === 'Where to?' &&
                        styles.placeholderText,
                    ]}
                    numberOfLines={1}
                  >
                    {this.state.dropLocation}
                  </Text>
                </View>
                <FontAwesome6
                  name="plus"
                  size={16}
                  color="#6B7280"
                  iconStyle="solid"
                />
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity
                style={styles.scheduleButton}
                onPress={() => {
                  this.setState({ openDatePicker: true, isScheduled: true });
                }}
                activeOpacity={0.8}
              >
                <FontAwesome6 name="clock" size={18} color="#6B7280" />
                <Text style={styles.scheduleButtonText}>Schedule</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.bookButton}
                onPress={this.rideRequestHandel}
                activeOpacity={0.8}
              >
                <FontAwesome6
                  name={this.state.isScheduled ? 'calendar-check' : 'car'}
                  size={18}
                  color="white"
                  iconStyle="solid"
                />
                <Text style={styles.bookButtonText}>
                  {this.state.isScheduled ? 'Schedule Ride' : 'Book Now'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Activity Button */}
            <TouchableOpacity
              style={styles.activityButton}
              onPress={() => this.props.navigation.navigate('ActivityScreen')}
              activeOpacity={0.8}
            >
              <FontAwesome6
                name="list"
                size={16}
                color="black"
                iconStyle="solid"
              />
              <Text style={styles.activityButtonText}>View Activity</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* Your existing modals and overlays */}
        {this.state.ShowAddressSearch && (
          <AddressSearch
            isPickupSelection={this.state.isPickupSelection}
            navigation={this.props.navigation}
            onLocationSelect={geoCodes => {
              if (this.state.isPickupSelection) {
                this.setState(
                  {
                    ShowAddressSearch: false,
                    latitude: geoCodes.geometry.location.lat,
                    longitude: geoCodes.geometry.location.lng,
                    myAddress: geoCodes.formatted_address,
                  },
                  () => {
                    if (this.state.geoCodes) {
                      this.updateRouteDirections();
                    }
                  },
                );
              } else {
                this.setState(
                  {
                    ShowAddressSearch: false,
                    geoCodes: geoCodes,
                    dropLocation: geoCodes.formatted_address,
                  },
                  () => {
                    this.updateRouteDirections();
                  },
                );
              }
            }}
            onBackPress={() => {
              this.setState({ ShowAddressSearch: false });
            }}
          />
        )}

        <MyDatePicker
          date={this.state.sheduleDate}
          onDateChange={(date: Date) => {}}
          format="DD/MM/YYYY"
          mode="date"
          onPressCancel={() => {
            this.setState({ openDatePicker: false });
          }}
          onDone={(data: string) => {
            this.setState({
              openDatePicker: false,
              sDate: data,
              openTimePicker: true,
            });
          }}
          visible={this.state.openDatePicker}
        />

        <TimePicker
          date={this.state.sheduleDate}
          onDateChange={(Time: Date) => {
            this.setState({ sheduleTime: Time });
          }}
          onPressCancel={() => {
            this.setState({ openTimePicker: false });
          }}
          onDone={(Time: string) => {
            this.setState({
              openTimePicker: false,
              sTime: Time,
            });
          }}
          visible={this.state.openTimePicker}
        />

        <MessageBox
          visible={this.state.showMessage}
          message={this.state.messageText}
          type={this.state.messageType}
          onPress={this.handleMessagePress}
        />

        <Loader isShow={this.state.isLoading} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  routeInfoCard: {
    position: 'absolute',
    top: 1,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  routeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  routeTextContainer: {
    flex: 1,
  },
  routeDistance: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  routeDuration: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  locationButton: {
    position: 'absolute',
    top: -100,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerShadow: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.3,
    marginTop: 2,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: BOTTOM_SHEET_HEIGHT,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  mainCard: {
    flex: 1,
  },
  scheduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  scheduleText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
  },
  locationContainer: {
    marginBottom: 24,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 16,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
    fontFamily: MainFont,
  },
  locationAddress: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  placeholderText: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  connectionLine: {
    width: 2,
    height: 20,
    backgroundColor: '#E5E7EB',
    marginLeft: 22,
    marginVertical: -8,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  scheduleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  scheduleButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    fontFamily: MainFont,
  },
  bookButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ColorFirst,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  bookButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: MainFont,
  },
  activityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  activityButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: MainFont,
  },
});

export default React.memo(TaxiScreen);
