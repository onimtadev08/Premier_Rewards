/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import { ColorFirst, ColorFour } from '../../../data/data';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { rideDetails } from '../api/TaxiBookingApi';

interface Props {
  rideID?: string;
  onAccept: () => void;
  onClose: () => void;
  navigation: any;
}

const DriverAllocatedCard: React.FC<Props> = ({
  rideID,
  onAccept,
  onClose,
}) => {
  const [driverName, setDriverName] = useState<string>('Driver name');
  const [rating, setRating] = useState<string>('4.5');
  const [vehicleType, setVehicleType] = useState<string>('Vehicle Type');
  const [vehicleNumber, setVehicleNumber] = useState<string>('Vehicle Number');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [bookingData, setBookingData] = useState<any>(null);

  const getRideDetails = async () => {
    try {
      if (!rideID) {
        throw new Error('No ride ID provided');
      }

      setIsLoading(true);
      setHasError(false);

      const result = await rideDetails(rideID);
      console.log('result : ', result);

      if (result.success && result.data && result.data.length > 0) {
        const rideData = result.data[0];
        setBookingData(result.data);

        // Update component state with ride data
        setDriverName(rideData.DriverName || rideData.driverName || 'Driver');
        setRating(rideData.DriverRating || '4.5');
        setVehicleType(rideData.VehicleType || rideData.vehicleType || 'Car');
        setVehicleNumber(rideData.VehicleNumber || 'Vehicle Number');

        setIsLoading(false);
      } else {
        throw new Error(result.message || 'Failed to get ride details');
      }
    } catch (error: any) {
      console.error('getRideDetails Error:', error);
      setHasError(true);
      setErrorMessage(error.message || 'Failed to load ride details');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (rideID) {
      getRideDetails();
    }
  }, [rideID]);

  const handleAllocateDriver = () => {
    if (bookingData) {
      onAccept();
    } else {
      onAccept();
    }
  };

  if (isLoading) {
    return (
      <View style={styles.Maincard}>
        <View style={styles.card}>
          <View style={styles.contentArea}>
            <Text style={styles.loadingText}>Loading driver details...</Text>
          </View>
        </View>
      </View>
    );
  }

  if (hasError) {
    return (
      <View style={styles.Maincard}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Error</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <FontAwesome6
                name="xmark"
                size={24}
                color="black"
                iconStyle="solid"
              />
            </TouchableOpacity>
          </View>
          <View style={styles.contentArea}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={getRideDetails}
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.Maincard}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Driver Allocated</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <FontAwesome6
              name="xmark"
              size={24}
              color={ColorFirst}
              iconStyle="solid"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.contentArea}>
          <View style={styles.avatar}>
            <FontAwesome6 name="user" size={50} color="#fff" />
          </View>

          <Text style={styles.name}>{driverName}</Text>
          <Text style={styles.rating}>
            {rating} <Text style={styles.star}>★</Text>
          </Text>

          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleTag}>{vehicleType}</Text>
            <Text style={styles.vehicleTag}>{vehicleNumber}</Text>
          </View>
        </View>

        <View style={styles.buttonArea}>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleAllocateDriver}
          >
            <Text style={styles.acceptText}>ACCEPT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  Maincard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  card: {
    borderWidth: 1,
    borderColor: ColorFirst,
    height: '40%',
    width: '85%',
    backgroundColor: ColorFour,
    borderRadius: 16,
    padding: 20,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: '10%',
    position: 'relative',
  },
  title: {
    fontSize: 18,
    justifyContent: 'center',
    alignItems: 'center',
    color: '#000',
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    right: 5,
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonArea: {
    height: '20%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: ColorFirst,
    borderRadius: 50,
    padding: 16,
    marginBottom: 12,
  },
  name: {
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
  },
  rating: {
    fontSize: 16,
    color: ColorFirst,
    marginVertical: 4,
  },
  star: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  vehicleInfo: {
    flexDirection: 'row',
    marginVertical: 12,
    gap: 10,
  },
  vehicleTag: {
    backgroundColor: ColorFirst,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    color: '#fff',
    fontSize: 12,
  },
  acceptButton: {
    borderColor: 'gold',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 32,
    backgroundColor: ColorFirst,
  },
  acceptText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    borderColor: 'gold',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  retryText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default React.memo(DriverAllocatedCard);
