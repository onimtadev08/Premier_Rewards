import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Platform,
} from 'react-native';
import { ColorFirst, ColorSecond } from '../../../data/data';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchCancelReasons } from '../api/TaxiBookingApi';
import { ReasonsType } from '../../../model/model';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import CustomeTextInput from '../../../Components/CustomeTextInput';

const { width: screenWidth } = Dimensions.get('window');

interface myProps {
  onSubmit: (reason: string, cancelID: string) => void;
  onClose?: () => void;
  navigation: any; // Add navigation prop
}

const CancelReasonPanel: React.FC<myProps> = ({
  onSubmit,
  onClose,
  navigation,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [selectedCancelID, setSelectedCancelID] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');
  const [reasons, setReasons] = useState<[]>([]);

  React.useEffect(() => {
    try {
      fetchCancelReasons().then(result => {
        if (result.success) {
          // Debug each reason object
          result.reasons.forEach((reason, index) => {});
          setReasons(result.reasons);
        }
      });
    } catch (error) {
      console.error('Error fetching cancel reasons:', error);
    }
  }, []);

  const handleSubmit = async () => {
    const reason = selectedReason || customReason;

    if (reason) {
      onSubmit(reason, selectedCancelID);
      const MID = await AsyncStorage.getItem('MID');
      await AsyncStorage.removeItem('RideID');
      //Navigate to TaxiScreen after submitting the reason
      navigation.replace('Home', { PlayerID: MID });
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleReasonSelect = (reason: string, cancelID: string) => {
    setSelectedReason(reason);
    setSelectedCancelID(cancelID || ''); // Fallback to empty string if undefined
    setCustomReason('');
  };

  const handleCustomReasonChange = (text: string) => {
    setCustomReason(text);
    if (text.trim()) {
      setSelectedReason(''); // Clear selected reason when typing custom reason
      setSelectedCancelID(''); // Clear selected cancelID when typing custom reason
    }
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.panelContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Cancel reason</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <FontAwesome6
              name="xmark"
              size={24}
              color="black"
              iconStyle="solid"
            />
          </TouchableOpacity>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={true}
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          nestedScrollEnabled={true}
          scrollEnabled={true}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.radioContainer}>
            {reasons.map((reason: ReasonsType, index) => (
              <TouchableOpacity
                key={index}
                style={styles.radioOption}
                onPress={() => {
                  handleReasonSelect(reason.CancelReasons, reason.CancelID);
                }}
              >
                <View style={styles.radioButton}>
                  <View
                    style={[
                      styles.radioButtonInner,
                      selectedReason === reason.CancelReasons &&
                        styles.radioButtonSelected,
                    ]}
                  />
                </View>
                <Text style={styles.radioText}>{reason.CancelReasons}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        <View style={styles.textInputContainer}>
          <CustomeTextInput
            placeholder="Write your reason..."
            placeholderTextColor={'#999'}
            value={customReason}
            onChangeText={handleCustomReasonChange}
            multiline
            numberOfLines={4}
            containerStyle={styles.customInputContainer}
          />
        </View>
        <View
          style={{
            justifyContent: 'center',
            alignContent: 'center',
            height: '20%',
          }}
        >
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitText}>SUBMIT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  panelContainer: {
    borderWidth: 1,
    borderColor: 'black',
    height: '50%',
    width: '90%',
    backgroundColor: '#dedfd1',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    alignContent: 'center',
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    position: 'relative',
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  title: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scrollContainer: {
    paddingBottom: Platform.OS === 'android' ? 5 : 0,
    height: '30%',
    width: '100%',
    flex: 0,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 10,
  },
  radioContainer: {
    width: '100%',
    paddingHorizontal: 5,
    paddingBottom: Platform.OS === 'android' ? 5 : 0,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginVertical: 4,
  },
  radioButton: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'black',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioButtonInner: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: 'transparent',
  },
  radioButtonSelected: {
    backgroundColor: 'black',
  },
  radioText: {
    color: '#000',
    fontSize: 14,
    flex: 1,
  },
  customReasonContainer: {
    marginBottom: 8,
  },
  textInputContainer: {
    flex: 1,
    paddingTop: 10,
    backgroundColor: '#dedfd1',
    width: '100%',
    height: '10%',
  },
  customInputContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 4,
    zIndex: 1,
  },
  submitButton: {
    alignSelf: 'center',
    marginVertical: 10,
    paddingHorizontal: 40,
    paddingVertical: 8,
    backgroundColor: ColorFirst,
    borderRadius: 5,
    borderColor: 'black',
    borderWidth: 2,
    marginTop: 30,
  },
  submitText: {
    color: 'black',
    fontWeight: 'bold',
  },
});

export default React.memo(CancelReasonPanel);
