/* eslint-disable react/jsx-no-undef */
/* eslint-disable react/self-closing-comp */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  BackHandler,
  Animated,
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import MapView, {
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';

import LinearGradient from 'react-native-linear-gradient';
import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  mainHeight,
  mainMargin,
} from '../../data/data.tsx';
import { endRide, rideDetails } from './api/TaxiBookingApi.tsx';

import { cancelRide } from './api/TaxiBookingApi.tsx';
import { BookingState, cancelType, RideEndType } from '../../model/model.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDirections } from '../../api/MapApi.tsx';

import MessageBox from '../../Components/MessageBox.tsx';
import TripEndCard from './component/TripEndCard.tsx';
import CancelReasonPanel from './component/CancelReasonPanel.tsx';
import DriverAcceptedPanel from './component/YourDriver.tsx';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Loader from '../../Components/Loader.tsx';
import { TaxiLoadingProps } from '../../Components/Navigation.tsx';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface Props {
  route: any;
  navigation: any;
}

interface State {
  region: Region;
  isLoading: boolean;
  loaderPosition: { x: number; y: number } | null;

  // Ride data from API
  rideData: any;
  pickup: { lat: number; lng: number } | null;
  drop: { lat: number; lng: number } | null;
  directions: any[];
  distance: string;
  duration: string;
  drivermobile: string;
  pickupAddress: string;
  dropAddress: string;
  driverName: string;
  driverimg: string;
  vehicalName: string;
  vehicleNumber: string;
  vehicleType: string;
  driverRate: string;
  rideID: string;
  bookings: BookingState[];
  cancelText: String;
  driverAccept: boolean;
  showCancelReasonPanel: boolean;
  showDriverAllocatedCard: boolean;
  showSearchingDriverPanel: boolean;
  tripStartedCardVisible: boolean;
  tripEndedCardVisible: boolean;
  widthValue: Animated.Value;
  heightValue: Animated.Value;
  tripModelVisible: boolean;
  ridestatus?: string; // <-- Added property

  // Loading states
  isLoadingRideDetails: boolean;
  isLoadingDirections: boolean;
  hasError: boolean;
  errorMessage: string;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  isShedule: boolean;
  Stime: string;
  SDate: string;
}

class TaxiLoadingScreen extends Component<TaxiLoadingProps, State> {
  mapRef: any;
  backHandler: any;
  unsubscribe: any;
  navigation: any;

  constructor(props: TaxiLoadingProps) {
    super(props);
    this.mapRef = React.createRef();

    // Check if we should show driver panel (coming from ActivityScreen)
    const showDriverPanel = props.route.params.rideID !== '' ? true : false;

    this.state = {
      tripModelVisible: false,
      bookings: [],
      region: {
        latitude: 6.9271, // Default to Colombo
        longitude: 79.8612,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      },
      isLoading: false,
      loaderPosition: null,

      drivermobile: '',
      rideData: null,
      pickup: null,
      drop: null,
      directions: [],
      distance: '',
      duration: '',
      pickupAddress: '',
      dropAddress: '',
      driverName: '',
      driverimg: '',
      vehicalName: '',
      vehicleNumber: '',
      vehicleType: '',
      driverRate: '',
      rideID: '',
      ridestatus: '',
      cancelText: 'Cancel',
      driverAccept: showDriverPanel,
      showCancelReasonPanel: false,
      showDriverAllocatedCard: false,
      showSearchingDriverPanel: !showDriverPanel,
      tripStartedCardVisible: false,
      tripEndedCardVisible: false,
      widthValue: new Animated.Value(0),
      heightValue: new Animated.Value(0),

      // Loading states
      isLoadingRideDetails: true,
      isLoadingDirections: false,
      hasError: false,
      errorMessage: '',
      showMessage: false,
      messageType: 'info',
      messageText: '',
      isShedule: false,
      Stime: '',
      SDate: '',
    };
  }

  componentDidMount(): void {
    try {
      this.navigation = this.props.navigation;

      // Handle back press
      this.backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        this.handleBackPress,
      );

      // Get ride details first
      this.getRideDetails();
    } catch (err) {
      console.error('componentDidMount Error:', err);
      this.setState({
        hasError: true,
        errorMessage: 'Failed to initialize screen',
        isLoadingRideDetails: false,
      });
    }
  }

  getRideDetails = async () => {
    try {
      const rideID = this.props.route.params?.rideID;
      if (!rideID) {
        throw new Error('No ride ID provided');
      }

      this.setState({ isLoadingRideDetails: true, hasError: false });

      const result = await rideDetails(rideID);
      console.log('result : ', result);

      if (result.success && result.data && result.data.length > 0) {
        if (result.data) {
          this.setState({ bookings: result.data }, () => {});
        }
        const rideData = result.data[0];

        // Debug log to see what data we're getting

        // Parse coordinates
        const pickup = {
          lat: parseFloat(rideData.FromLatitude),
          lng: parseFloat(rideData.FromLongitude),
        };

        const drop = {
          lat: parseFloat(rideData.ToLatitude),
          lng: parseFloat(rideData.ToLongitude),
        };

        // Update state with ride data - Make sure all fields are properly mapped
        this.setState(
          {
            rideData: rideData,
            ridestatus: rideData.RideStatus,

            rideID: rideData.RideID,
            pickup: pickup,
            drop: drop,
            pickupAddress: rideData.FromAddress || 'Unknown pickup location',
            dropAddress: rideData.ToAddress || 'Unknown drop location',
            distance: rideData.Distance || '0 km',
            duration: rideData.Duration || '0 min',
            drivermobile: rideData.DriverTP_No,
            driverName: rideData.DriverName || rideData.driverName || 'Driver',
            driverimg: rideData.DriverImg || '',
            vehicalName: rideData.VehicleName || 'Vehicle',
            vehicleNumber: rideData.VehicleNumber || '',
            vehicleType: rideData.VehicleType || rideData.vehicleType || 'Car',
            driverRate: rideData.DriverRating || '0.0',
            isLoadingRideDetails: false,
            isShedule: rideData.IsLater,
            Stime: rideData.ScheduleTime,
            SDate: rideData.ScheduleDate,
          },
          () => {
            // Debug log to see final state

            // After setting ride data, get directions and center map
            this.getDirectionsAndCenterMap();
            this.startDriverAllocationProcess();
          },
        );
      } else {
        throw new Error(result.message || 'Failed to get ride details');
      }
    } catch (error: any) {
      console.error('getRideDetails Error:', error);
      this.setState({
        hasError: true,
        errorMessage: error.message || 'Failed to load ride details',
        isLoadingRideDetails: false,
      });
    }
  };

  getDirectionsAndCenterMap = async () => {
    try {
      const { pickup, drop } = this.state;

      if (!pickup || !drop) {
        console.warn('Missing pickup or drop coordinates');
        this.centerMapWithoutDirections();
        return;
      }

      this.setState({ isLoadingDirections: true });

      // Format the request payload to match what the API expects
      const requestPayload = {
        origins: {
          lat: pickup.lat,
          lng: pickup.lng,
        },
        destination: {
          lat: drop.lat,
          lng: drop.lng,
        },
      };

      // Get directions from API
      const directionsResult = await getDirections(requestPayload);

      if (directionsResult && directionsResult.length > 0) {
        this.setState(
          {
            directions: directionsResult,
            isLoadingDirections: false,
          },
          () => {
            this.centerMapView();
          },
        );
      } else {
        // If no directions, just center map with pickup/drop
        this.setState({ isLoadingDirections: false });
        this.centerMapWithoutDirections();
      }
    } catch (error) {
      console.error('getDirections Error:', error);
      this.setState({ isLoadingDirections: false });
      this.centerMapWithoutDirections();
    }
  };

  centerMapWithoutDirections = () => {
    const { pickup, drop } = this.state;

    if (!pickup || !drop) return;

    // Calculate the center point between pickup and drop
    const centerLat = (pickup.lat + drop.lat) / 2;
    const centerLng = (pickup.lng + drop.lng) / 2;

    // Set initial delta values for zoom level
    const latDelta = Math.abs(pickup.lat - drop.lat) * 1.5;
    const lngDelta = Math.abs(pickup.lng - drop.lng) * 1.5;

    const newRegion = {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(0.01, latDelta),
      longitudeDelta: Math.max(0.01, lngDelta),
    };

    this.setState({ region: newRegion }, () => {
      setTimeout(() => {
        this.centerMapView();
      }, 500);
    });
  };

  centerMapView = () => {
    const { pickup, drop, directions } = this.state;

    setTimeout(() => {
      if (this.mapRef.current && pickup && drop) {
        let coordinatesToFit = [];

        // If we have directions, use those points
        if (directions && directions.length > 0) {
          coordinatesToFit = directions;
        } else {
          // Fallback to just showing pickup and drop
          coordinatesToFit = [
            { latitude: pickup.lat, longitude: pickup.lng },
            { latitude: drop.lat, longitude: drop.lng },
          ];
        }

        const edgePadding = {
          top: 50,
          right: 100,
          bottom: 80,
          left: 100,
        };

        this.mapRef.current.fitToCoordinates(coordinatesToFit, {
          edgePadding,
          animated: true,
        });
      }
    }, 1000);
    // this.getRideDetails();
  };

  startDriverAllocationProcess = () => {
    // Skip the driver allocation animation if we're coming from ActivityScreen
    if (!this.props.route.params?.rideID) {
      setTimeout(() => {
        this.setState({ isLoading: true });
        this.updateLoaderPosition();
      }, 1200);

      setTimeout(() => {
        this.setState(
          {
            showDriverAllocatedCard: true,
            isLoading: false,
            showSearchingDriverPanel: false,
          },
          () => {
            this.animateCard();
          },
        );
      }, 5000);
    }
  };

  componentWillUnmount() {
    if (this.backHandler) this.backHandler.remove();
    if (this.unsubscribe) this.unsubscribe();
  }

  handleBackPress = () => {
    const {
      showDriverAllocatedCard,
      tripStartedCardVisible,
      tripEndedCardVisible,
      showCancelReasonPanel,
    } = this.state;

    // Block back press when a popup or panel is visible
    if (
      showDriverAllocatedCard ||
      tripStartedCardVisible ||
      tripEndedCardVisible ||
      showCancelReasonPanel
    ) {
      return true; // Block default back action
    }

    // Allow default back behavior
    return false;
  };

  animateCard = () => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(this.state.widthValue, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false,
        }),
        Animated.timing(this.state.heightValue, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(this.state.widthValue, {
          toValue: 350,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(this.state.heightValue, {
          toValue: 800,
          duration: 300,
          useNativeDriver: false,
        }),
      ]),
    ]).start();
  };

  updateLoaderPosition = async () => {
    const { pickup } = this.state;
    if (this.mapRef.current && pickup) {
      try {
        const point = await this.mapRef.current.pointForCoordinate({
          latitude: pickup.lat,
          longitude: pickup.lng,
        });
        this.setState({ loaderPosition: point });
      } catch (err) {
        console.warn('Failed to get screen position for pickup:', err);
      }
    }
  };

  onRegionChangeComplete = (region: Region) => {
    this.setState({ region }, () => {
      this.updateLoaderPosition();
    });
  };

  handleAcceptDriver = () => {
    this.setState({
      showDriverAllocatedCard: false,
      driverAccept: true,
    });

    // Update booking state to "Ongoing"
    const bookingData = {
      id: Date.now().toString(),
      dropLocation: {
        address: this.state.dropAddress,
        lat: this.state.drop?.lat,
        lng: this.state.drop?.lng,
      },
      pickupLocation: {
        address: this.state.pickupAddress,
        lat: this.state.pickup?.lat,
        lng: this.state.pickup?.lng,
      },
      date:
        new Date().toLocaleDateString() +
        ' ' +
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      state: 'Ongoing',
      distance: this.state.distance,
      duration: this.state.duration,
      directions: this.state.directions,
    };

    setTimeout(() => {
      this.setState({ tripStartedCardVisible: true });

      setTimeout(() => {
        this.setState({ tripEndedCardVisible: true });
      }, 5000);
    }, 5000);
  };

  renderCustomMarker = () => {
    return (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 30,
          height: 30,
        }}
      >
        <FontAwesome6
          name="circle-dot"
          color={'black'}
          size={20}
          style={{
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        />
      </View>
    );
  };

  renderErrorState = () => {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {this.state.errorMessage}</Text>
        <TouchableWithoutFeedback onPress={this.getRideDetails}>
          <View style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  };

  renderLoadingState = () => {
    return (
      <View style={styles.loadingContainer}>
        {/* <LoaderKit
          style={{width: 50, height: 50, marginBottom: 20}}
          name={'BallSpinFadeLoader'}
          color={'white'}
        /> */}
        <Text style={styles.loadingText}>Loading ride details...</Text>
      </View>
    );
  };

  handleTripAction = async (isClose: boolean) => {
    try {
      // Close the modal first
      this.setState({ tripModelVisible: false });

      // Use requestAnimationFrame to ensure smooth animation completion
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // Double RAF ensures modal animation completes on iOS

          this.setState({ tripModelVisible: false });
          this.props.navigation.navigate('TaxiDetailsScreen', {
            newBooking: this.state.bookings,
          });
        });
      });
    } catch (error) {
      console.error('Failed to update trip status', error);

      this.setState({
        tripModelVisible: false,
      });
    }
  };

  async handleModalClose() {
    try {
      // Check if component is still mounted

      // Close the modal first
      this.setState({ tripModelVisible: false });

      // Remove the RideID from AsyncStorage
      await AsyncStorage.removeItem('RideID');
    } catch (error) {
      console.error('Error closing modal:', error);

      // Even if AsyncStorage fails, still close the modal

      this.setState({ tripModelVisible: false });
    }
  }

  handleTourEnd = async () => {
    try {
      this.setState({ tripModelVisible: true });

      const MID = await AsyncStorage.getItem('MID');
      const RideID = this.state.rideID;

      const data: RideEndType = {
        MemberID: MID || '',
        RideID: RideID || '',
      };

      const result = await endRide(data);

      if (result) {
      } else {
        this.showMessageDialog('error', 'Failed to end ride');
      }
    } catch (error) {
      console.error(error);
      this.showMessageDialog('error', 'Server Connection error');
      this.setState({
        tripModelVisible: false,
      });
    }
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

  render() {
    const {
      region,
      isLoading,
      loaderPosition,
      showCancelReasonPanel,
      driverAccept,
      showDriverAllocatedCard,
      showSearchingDriverPanel,
      pickup,
      drop,
      directions,
      distance,
      duration,
      pickupAddress,
      drivermobile,
      dropAddress,
      driverName,
      driverimg,
      vehicalName,
      vehicleNumber,
      vehicleType,
      driverRate,
      rideID,
      isLoadingRideDetails,
      hasError,
      rideData,
      ridestatus,
    } = this.state;

    // Show error state if there's an error
    if (hasError) {
      return (
        <View
          style={{
            width: '100%',
            flex: 1,
            backgroundColor: 'white',
          }}
        >
          {this.renderErrorState()}
        </View>
      );
    }

    // Show loading state while fetching ride details
    if (isLoadingRideDetails || !pickup || !drop) {
      return (
        <View
          style={{
            width: '100%',
            flex: 1,
            backgroundColor: 'white',
          }}
        >
          {this.renderLoadingState()}
        </View>
      );
    }

    // Determine booking state from rideData (fetched from API)
    const bookingState = this.state.ridestatus || 'test'; // Use API data, not route params
    const cancelReason = rideData?.CancelReson || ''; // Use API data, not route params
    return (
      <View style={{ width: '100%', flex: 1, backgroundColor: 'white' }}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.safeArea}>
            <View style={{ flex: 1, flexDirection: 'column' }}>
              <View style={styles.mapContainer}>
                <MapView
                  zoomEnabled={true}
                  scrollDuringRotateOrZoomEnabled={false}
                  scrollEnabled={true}
                  pitchEnabled={false}
                  ref={this.mapRef}
                  zoomTapEnabled={true}
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  showsCompass={true}
                  showsUserLocation={false}
                  showsMyLocationButton={false}
                  mapType="standard"
                  initialRegion={region}
                  onMapReady={this.centerMapView}
                  onLayout={this.centerMapView}
                  onRegionChangeComplete={this.onRegionChangeComplete}
                  userInterfaceStyle="light"
                  moveOnMarkerPress={false}
                >
                  {/* Display route if directions exist, otherwise show direct line */}
                  {directions && directions.length > 0 ? (
                    <Polyline
                      coordinates={directions}
                      strokeWidth={3}
                      strokeColors={['black']}
                    />
                  ) : (
                    pickup &&
                    drop && (
                      <Polyline
                        coordinates={[
                          { latitude: pickup.lat, longitude: pickup.lng },
                          { latitude: drop.lat, longitude: drop.lng },
                        ]}
                        strokeWidth={3}
                        strokeColors={['black']}
                      />
                    )
                  )}

                  {/* Pickup Marker */}
                  <Marker
                    key="pickup-marker"
                    coordinate={{
                      latitude: pickup.lat,
                      longitude: pickup.lng,
                    }}
                    anchor={{ x: 0.5, y: 0.5 }}
                    centerOffset={{ x: 0, y: 0 }}
                    tracksViewChanges={false}
                    zIndex={1000}
                    flat={false}
                  >
                    {this.renderCustomMarker()}
                  </Marker>

                  {/* Drop Marker */}
                  <Marker
                    key="drop-marker"
                    coordinate={{
                      latitude: drop.lat,
                      longitude: drop.lng,
                    }}
                    anchor={{ x: 0.5, y: 0.5 }}
                    centerOffset={{ x: 0, y: 0 }}
                    tracksViewChanges={false}
                    zIndex={1001}
                    flat={false}
                  >
                    {this.renderCustomMarker()}
                  </Marker>
                </MapView>

                {/* Please Wait loader */}

                {/* <LoaderKit
                          style={{width: 25, height: 25, marginRight: 10}}
                          name={'BallSpinFadeLoader'}
                          color={'white'}
                        />
                        <Text
                          style={{
                            color: 'white',
                            textAlign: 'center',
                            fontSize: 18,
                            fontWeight: 'bold',
                          }}>
                          Please Wait...
                        </Text> */}
              </View>

              {/* Driver panel */}

              <DriverAcceptedPanel
                tripStatus={
                  (this.state.ridestatus as
                    | 'Requested'
                    | 'Cancelled'
                    | 'Ongoing'
                    | 'Allocated'
                    | 'Finished') || ''
                }
                driverimg={driverimg}
                driverName={driverName}
                driverRate={driverRate}
                vehicleType={vehicleType}
                vehicleName={vehicalName}
                pickupAddress={pickupAddress}
                dropAddress={dropAddress}
                distance={distance}
                duration={duration}
                cancelReason={cancelReason}
                onCancel={() => this.setState({ showCancelReasonPanel: true })}
                onFinished={this.handleTourEnd}
                centerMapView={(this.centerMapView, this.getRideDetails)}
                isShedule={this.state.isShedule}
                SDate={this.state.SDate}
                STime={this.state.Stime}
                getRideDetails={this.getRideDetails}
                drivermobile={drivermobile}
              />

              {/* Cancel reason panel */}
              {showCancelReasonPanel && (
                <Modal
                  hardwareAccelerated={true}
                  animationType="slide"
                  animated={true}
                  transparent={true}
                >
                  <View style={styles.modalRootContainer}>
                    <View style={styles.modalOverlay}>
                      <CancelReasonPanel
                        navigation={this.props.navigation}
                        onSubmit={(reason, cancelID) => {
                          this.saveCancelReason(reason, rideID, cancelID);
                          this.setState({ showCancelReasonPanel: false });
                        }}
                        onClose={() =>
                          this.setState({ showCancelReasonPanel: false })
                        }
                      />
                    </View>
                  </View>
                </Modal>
              )}
              <Modal
                hardwareAccelerated={true}
                animationType="slide"
                transparent={true}
                visible={this.state.tripModelVisible === true}
              >
                <TripEndCard
                  onAccept={() => this.handleTripAction(false)}
                  onClose={() => this.handleModalClose()}
                  navigation={this.props.navigation}
                />
              </Modal>
              <MessageBox
                visible={this.state.showMessage}
                message={this.state.messageText}
                type={this.state.messageType}
                onPress={this.handleMessagePress}
              />
            </View>
            {this.state.isLoading ? (
              <Loader isShow={this.state.isLoading} />
            ) : null}
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  }

  async saveCancelReason(reason: string, rideID: string, cancelID: string) {
    try {
      const MID = await AsyncStorage.getItem('MID');

      const data: cancelType = {
        MemberDetails: {
          MemberID: MID ? MID : '',
          RideID: rideID,
        },
        CancelDetails: {
          CancelID: cancelID,
          CancelReson: reason,
          DateTime: new Date().toLocaleString(),
        },
      };

      const result = await cancelRide(data);

      if (result) {
      }
    } catch (error) {
      console.error(error);
    }
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: screenWidth,
    height: '100%',
    marginBottom: mainMargin,
  },
  safeArea: {
    height: '100%',
  },
  mapContainer: {
    height: '80%',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 1,
    pointerEvents: 'box-none',
  },
  modalRootContainer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: ColorSecond,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default React.memo(TaxiLoadingScreen);
