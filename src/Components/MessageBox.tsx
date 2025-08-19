// MessageBox.tsx
import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Keyboard,
} from 'react-native';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { ColorFirst, ColorFour, MainFont } from '../data/data';
import { MessageType } from '../model/model';

const { height } = Dimensions.get('window');

interface MessageBoxProps {
  visible: boolean;
  message: string;
  type: MessageType;

  // For confirmation dialogs
  button1Text?: string;
  button2Text?: string;
  onButton1Press?: () => void;
  onButton2Press?: () => void;

  // For simple dialogs (success, error, info)
  onPress?: (type: MessageType) => void;

  // For info messages with Yes/No options
  showYesNo?: boolean;
  onYes?: () => void;
  onNo?: () => void;
}

const MessageBox: React.FC<MessageBoxProps> = ({
  visible,
  message,
  type,
  button1Text,
  button2Text,
  onButton1Press,
  onButton2Press,
  onPress,
  showYesNo = false,
  onYes,
  onNo,
}) => {
  useEffect(() => {
    console.log('visible : ', visible);

    if (visible) {
      Keyboard.dismiss();
    }
  }, [visible]);

  const getIconConfig = () => {
    switch (type) {
      case 'success':
        return {
          name: 'circle-check',
          color: ColorFirst,
          buttonColor: ColorFirst,
        };
      case 'error':
        return {
          name: 'circle-exclamation',
          color: ColorFirst,
          buttonColor: ColorFirst,
        };
      case 'info':
        return {
          name: 'circle-exclamation',
          color: ColorFirst,
          buttonColor: ColorFirst,
        };
      case 'confirmation':
        return {
          name: 'circle-question',
          color: ColorFirst,
          buttonColor: ColorFirst,
        };
      default:
        return {
          name: 'infocirlce',
          color: ColorFirst,
          buttonColor: ColorFirst,
        };
    }
  };

  const iconConfig = getIconConfig();

  const renderButtons = () => {
    if (type === 'confirmation') {
      // Confirmation dialog with two buttons
      return (
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={onButton1Press}>
            <Text style={styles.buttonText}>{button1Text || 'Yes'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button_secondary}
            onPress={onButton2Press}
          >
            <Text style={styles.buttonText_secondary}>
              {button2Text || 'Cancel'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    } else if (type === 'info' && showYesNo) {
      // Info dialog with Yes/No options
      return (
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.yesButton]} onPress={onYes}>
            <Text style={styles.buttonText}>Yes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.noButton} onPress={onNo}>
            <Text style={styles.buttonText}>No</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      // Single button for success, error, or simple info
      return (
        <TouchableOpacity
          style={[
            styles.singleButton,
            { backgroundColor: iconConfig.buttonColor },
          ]}
          onPress={() => {
            if (onPress) {
              onPress(type);
            }
          }}
        >
          <Text style={styles.buttonText}>Done</Text>
        </TouchableOpacity>
      );
    }
  };

  return (
    <Modal transparent={true} visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.box}>
          {/* Icon */}
          <View
            style={[
              styles.messageIconContainer,
              {
                backgroundColor: type === 'success' ? ColorFirst : ColorFirst,
              },
            ]}
          >
            <Text style={styles.messageIcon}>
              {type === 'success' ? '✓' : '!'}
            </Text>
          </View>

          {/* Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.message}>{message}</Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>{renderButtons()}</View>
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
    zIndex: 2,
  },
  box: {
    backgroundColor: 'white',
    zIndex: 10000,
    width: '85%',
    minHeight: height * 0.325,
    justifyContent: 'center',
    alignItems: 'center',
    //borderWidth: 1,
    //borderColor: 'black',
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 15,
    position: 'relative',
  },
  iconWrapper: {
    backgroundColor: 'white',
    borderRadius: 100,
    borderColor: 'black',
    borderWidth: 3,
    position: 'absolute',
    top: -30,
    alignSelf: 'center',
    padding: 5,
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  messageIcon: {
    fontSize: 30,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  message: {
    fontSize: 20,
    color: 'black',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: MainFont,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 150,
    backgroundColor: ColorFirst,
  },
  button_secondary: {
    flex: 1,
    marginHorizontal: 5,
    padding: 12,
    backgroundColor: 'black',
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    fontFamily: MainFont,
  },
  buttonText_secondary: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  singleButton: {
    padding: 12,
    width: '75%',
    alignItems: 'center',
    borderRadius: 10,
  },
  yesButton: {
    backgroundColor: '#ff4444',
    padding: 12,
    flex: 1,
    alignItems: 'center',
    borderRadius: 8,
    marginRight: 5,
  },
  noButton: {
    backgroundColor: '#666',
    padding: 12,
    flex: 1,
    alignItems: 'center',
    borderRadius: 8,
    marginLeft: 5,
  },
});

export default MessageBox;
