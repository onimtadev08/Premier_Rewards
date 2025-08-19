import React from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import EyeButton from '../images/svg/eye.svg';

interface CustomTextInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  showEyeButton?: boolean;
  onEyePress?: () => void;
  keybordtype: string;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder = '',
  secureTextEntry = false,
  showEyeButton = false,
  onEyePress,
  keybordtype,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          { backgroundColor: '#F2F1F0', paddingStart: 10, borderRadius: 5 },
        ]}
      >
        <TextInput
          style={[styles.textInput, showEyeButton && { paddingRight: 50 }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#999"
          secureTextEntry={secureTextEntry}
          autoCapitalize="none"
          keyboardType={keybordtype}
        />
        {showEyeButton && (
          <TouchableOpacity style={styles.eyeButton} onPress={onEyePress}>
            <EyeButton width={20} height={20} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 30,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    fontFamily: 'Marcellus-Regular',
  },
  inputWrapper: {
    flexDirection: 'row',
  },
  textInput: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingVertical: 12,

    fontSize: 16,
    color: '#333',
  },
  eyeButton: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
    padding: 5,
  },
});

export default CustomTextInput;
