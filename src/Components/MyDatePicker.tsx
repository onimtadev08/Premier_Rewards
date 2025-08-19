import React, { useState } from 'react';
import DatePicker from 'react-native-date-picker';
import { View, Modal, TouchableOpacity, Text, StyleSheet } from 'react-native';
import moment from 'moment';
import { ColorFirst } from '../data/data';

interface DatePickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  onPressCancel: () => void;
  mode?: 'date' | 'time' | 'datetime';
  minimumDate?: Date;
  maximumDate?: Date;
  format?: string;
  locale?: string;
  onDone: (data: string) => void;
  visible: boolean; // Add this prop to control modal visibility
}

const MyDatePicker = (prop: DatePickerProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(prop.date);

  React.useEffect(() => {
    setSelectedDate(prop.date);
  }, [prop.date]);

  React.useEffect(() => {
    prop.onDateChange(selectedDate);
  }, [prop, selectedDate]);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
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
          <Text style={styles.title}>Select Date</Text>
          <DatePicker
            open={true}
            modal
            date={selectedDate}
            onDateChange={handleDateChange}
            mode={prop.mode}
            minimumDate={prop.minimumDate}
            maximumDate={prop.maximumDate}
            theme="light"
            onConfirm={date => {
              prop.onDone(moment(date).format('YYYY/MM/DD'));
            }}
            onCancel={() => {
              prop.onPressCancel();
            }}
          />
          {/* 
          <DatePicker
            mode={prop.mode || 'date'} // Default to 'date' if not provided
            minimumDate={prop.minimumDate}
            maximumDate={prop.maximumDate}
            onDateChange={handleDateChange}
            modal
            open={true}
            date={selectedDate}
            onConfirm={date => {
              prop.onPressCancel();
            }}
            onCancel={() => {
              prop.onPressCancel();
            }}
          /> */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={prop.onPressCancel}
            >
              <Text style={{ color: 'black', fontWeight: '500' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() =>
                prop.onDone(moment(selectedDate).format('YYYY/MM/DD'))
              }
            >
              <Text style={{ color: 'black', fontWeight: '500' }}>Done</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    width: '80%',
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
  buttonRow: {
    flexDirection: 'row',
    marginTop: 32,
    width: '100%',
    justifyContent: 'space-between',
  },
  cancelBtn: {
    borderColor: 'gold',
    borderWidth: 2,
    padding: 10,
    width: '45%',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  doneBtn: {
    backgroundColor: 'gold',
    padding: 10,
    width: '45%',
    alignItems: 'center',
    borderRadius: 10,
  },
});

export default MyDatePicker;
