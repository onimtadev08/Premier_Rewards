// MessageBox.tsx
import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { ColorFirst, ColorTherd } from '../data/data';
import { ThousandSeparator } from '../utilitis/utilities';

interface MessageBoxProps {
  visible: boolean;
  QRValue: string;
  Amount: number;
  onButtonCancel: () => void;
}

const qrCodeSize = 200;

const QRMassageBox: React.FC<MessageBoxProps> = ({
  visible,
  QRValue,
  Amount,
  onButtonCancel,
}) => {
  const [seconds, setSeconds] = useState<number>(180);

  useEffect(() => {
    if (seconds === 0) {
      onButtonCancel();
      return;
    }
    const interval = setInterval(() => {
      setSeconds(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [onButtonCancel, seconds]);

  return (
    <Modal transparent visible={visible} animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <QRCode
            value={QRValue}
            size={qrCodeSize}
            color="black"
            backgroundColor="white"
          />
          {/* Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.main_message}>
              LKRc {ThousandSeparator(Amount.toString())}
            </Text>
          </View>
          <View style={styles.messageContainer}>
            <Text style={styles.message}>
              Hold your QR code against the{'\n'}other device
            </Text>
          </View>
          <View style={styles.messageContainer}>
            <Text style={[styles.message, { fontSize: 30 }]}>{seconds}</Text>
          </View>
          <View style={styles.messageContainer}>
            <Text style={styles.message}>Seconds</Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={onButtonCancel}>
              <Text style={styles.buttonText}>Cancel</Text>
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },

  box: {
    zIndex: 10000,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 50,
    width: '95%',
    height: '75%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ColorFirst,
  },
  messageContainer: {
    marginBottom: 20,
  },
  main_message: {
    fontSize: 40,
    textAlign: 'center',
    color: ColorTherd,
    marginTop: 20,
  },
  message: {
    fontSize: 20,
    textAlign: 'center',
    color: ColorTherd,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  button: {
    marginTop: 10,
    backgroundColor: ColorFirst,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '40%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
  },
});
export default QRMassageBox;
