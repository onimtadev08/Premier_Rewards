import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ColorFirst, ColorFour } from '../../../data/data';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

interface Props {
  onAccept: () => void;
  onClose: () => void;
  navigation: any;
}

const TripEndCard: React.FC<Props> = ({ onAccept, onClose, navigation }) => {
  const [bookingData, setBookingData] = useState<any>(null);

  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        const bookingJson = await AsyncStorage.getItem('currentBooking');
        if (bookingJson) {
          setBookingData(JSON.parse(bookingJson));
        }
      } catch (error) {
        console.error('Error fetching booking data:', error);
      }
    };

    fetchBookingData();
  }, []);

  const handleRateDriver = () => {
    if (bookingData) {
      onAccept();
    }
    onAccept();
  };

  return (
    <View style={styles.Maincard}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Trip</Text>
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
          <View style={styles.iconWrapper}>
            <FontAwesome6 name="circle-check" size={64} color="#00C853" />
          </View>

          <View style={styles.messageWrapper}>
            <Text style={styles.message}>Your trip has{'\n'}Ended !!!</Text>
          </View>

          <View style={styles.subMessageWrapper}>
            <Text style={styles.smessage}>
              Thank you for riding with us {'\n'}See you again soon ...
            </Text>
          </View>
        </View>

        <View style={styles.buttonArea}>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleRateDriver}
          >
            <Text style={styles.acceptText}>Rate Your Driver</Text>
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
    borderColor: 'black',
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
    position: 'relative', // Add this to enable absolute positioning for children
  },
  title: {
    fontSize: 18,
    justifyContent: 'center',
    alignItems: 'center',
    color: '#000',
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center', // Add this for extra centering assurance
  },
  closeButton: {
    position: 'absolute', // Position absolutely to remove from flex flow
    right: 5, // Position to the right edge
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
  iconWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  messageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  message: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  subMessageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  smessage: {
    fontSize: 12,
    color: '#000',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  acceptButton: {
    borderColor: 'black',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 32,
  },
  acceptText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default React.memo(TripEndCard);
