import React, { useState } from 'react';
import DatePicker from 'react-native-date-picker';
import { View, Modal, TouchableOpacity, Text, StyleSheet } from 'react-native';
import moment from 'moment';
import { ColorFirst } from '../data/data';

interface TimePickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  onPressCancel: () => void;
  minimumDate?: Date;
  maximumDate?: Date;
  locale?: string;
  onDone: (data: string) => void;
  visible: boolean;
  is24hourSource?: boolean;
}

const MyTimePicker = (prop: TimePickerProps) => {
  const [selectedTime, setSelectedTime] = useState<Date>(prop.date);

  React.useEffect(() => {
    setSelectedTime(prop.date);
  }, [prop.date]);

  React.useEffect(() => {
    prop.onDateChange(selectedTime);
  }, [selectedTime]);

  const handleTimeChange = (time: Date) => {
    setSelectedTime(time);
  };

  // Format time in 12-hour format for display
  const formatTime12Hour = (date: Date) => {
    return moment(date).format('hh:mm A');
  };

  return (
    <Modal
      visible={prop.visible}
      transparent
      animationType="slide"
      onRequestClose={prop.onPressCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Select Time</Text>

          {/* Headers for Hours and Minutes */}
          <View style={styles.headerContainer}>
            <Text style={styles.headerText}>Hours</Text>
            <Text style={styles.headerText}>Minutes</Text>
            <Text style={styles.headerText}>AM/PM</Text>
          </View>

          {/* Current selected time display */}
          <View style={styles.timeDisplayContainer}>
            <Text style={styles.timeDisplay}>
              {formatTime12Hour(selectedTime)}
            </Text>
          </View>

          <DatePicker
            modal
            open={true}
            date={selectedTime}
            onDateChange={handleTimeChange}
            mode="time"
            minimumDate={prop.minimumDate}
            maximumDate={prop.maximumDate}
            theme="light"
            is24hourSource="locale" // Force 12-hour format based on locale
            locale={prop.locale || 'en'}
            onConfirm={date => {
              prop.onDone(formatTime12Hour(date));
            }}
            onCancel={() => {
              prop.onPressCancel();
            }}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={prop.onPressCancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => prop.onDone(formatTime12Hour(selectedTime))}
            >
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gold',
  },
  title: {
    color: 'black',
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  headerText: {
    color: 'gold',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
  },
  timeDisplayContainer: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'gold',
  },
  timeDisplay: {
    color: 'black',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 32,
    width: '100%',
    justifyContent: 'space-between',
  },
  cancelBtn: {
    borderColor: 'gold',
    borderWidth: 2,
    padding: 12,
    width: '45%',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  cancelText: {
    color: 'black',
    fontWeight: '500',
    fontSize: 16,
  },
  doneBtn: {
    backgroundColor: 'gold',
    padding: 12,
    width: '45%',
    alignItems: 'center',
    borderRadius: 10,
  },
  doneText: {
    color: 'black',
    fontWeight: '500',
    fontSize: 16,
  },
});

export default MyTimePicker;
