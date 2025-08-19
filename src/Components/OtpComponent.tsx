/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/self-closing-comp */
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Keyboard,
  Modal,
} from 'react-native';
import { ColorFirst } from '../data/data';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Responsive helper functions
const wp = (percentage: number) => (width * percentage) / 100;
const hp = (percentage: number) => (height * percentage) / 100;
const responsiveFontSize = (size: number) => {
  const scale = width / 320; // Base width for scaling
  const newSize = size * scale;
  return Math.max(12, Math.min(newSize, size * 1.2)); // Min 12, max 120% of original
};

interface OtpText {
  Text: string;
}
interface errorMsgProps {
  msg: string;
  onPressCancel: () => void;
  onReturnOtp: (otp: string) => void;
  onResendOtp: () => void;
  onPressDone: (otp: string) => void;
  visible: boolean;
}

const OtpMsg: React.FC<errorMsgProps> = ({
  msg,
  onPressCancel,
  onReturnOtp,
  onResendOtp,
  onPressDone,
  visible,
}) => {
  const ref_input1 = useRef<TextInput | null>(null);
  const ref_input2 = useRef<TextInput | null>(null);
  const ref_input3 = useRef<TextInput | null>(null);
  const ref_input4 = useRef<TextInput | null>(null);

  const [Text1, setText1] = useState<string>('');
  const [Text2, setText2] = useState<string>('');
  const [Text3, setText3] = useState<string>('');
  const [Text4, setText4] = useState<string>('');

  const [second, setSecond] = useState<number>(60);
  const [isEnable, setEnable] = useState<boolean>(false);
  const [start, setStart] = useState<boolean>(true);

  React.useEffect(() => {
    Keyboard.dismiss();
    resendOTP();
  }, [start]);

  const resendOTP = () => {
    let s = second;
    setEnable(true);
    let interval = setInterval(() => {
      s = s - 1;

      if (s < 10) {
        setSecond(0 + s);
      } else {
        setSecond(s);
      }

      if (s === 0) {
        setEnable(false);
        setSecond(60);
        clearInterval(interval);
      }
    }, 1000);
  };

  // REMOVED: The useEffect that was triggering onReturnOtp when Text4 changed
  // React.useEffect(() => {
  //   if (Text1 + '' + Text2 + '' + Text3 + '' + Text4 !== '') {
  //     onReturnOtp(Text1 + '' + Text2 + '' + Text3 + '' + Text4);
  //     setText1('');
  //     setText2('');
  //     setText3('');
  //     setText4('');
  //   }
  // }, [Text4]);

  const handleVerifyPress = () => {
    Keyboard.dismiss();

    let val: boolean = true;

    if (Text1 === '') {
      val = false;
    }

    if (Text2 === '') {
      val = false;
    }

    if (Text3 === '') {
      val = false;
    }

    if (Text4 === '') {
      val = false;
    }

    if (Text1 + '' + Text2 + '' + Text3 + '' + Text4 !== '' && val) {
      onReturnOtp(Text1 + '' + Text2 + '' + Text3 + '' + Text4);
      setText1('');
      setText2('');
      setText3('');
      setText4('');
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'flex-start',
          backgroundColor: 'rgba(128,128,128,0.5)',
          // Changed to rgba for better visibility
        }}
      >
        <View
          style={{
            marginTop: hp(10),
            backgroundColor: 'white',
            width: wp(90),
            maxWidth: 400,
            minHeight: hp(45),
            paddingHorizontal: wp(5),
            paddingVertical: hp(3),
            borderRadius: wp(5),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 8,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Header Message */}
          <View style={{ alignItems: 'center', marginBottom: hp(2) }}>
            <Text
              style={{
                textAlign: 'center',
                color: 'black',
                fontSize: responsiveFontSize(18),
                fontWeight: '500',
                fontFamily: 'NotoSerifGrantha-Regular',
                lineHeight: responsiveFontSize(24),
                paddingHorizontal: wp(2),
              }}
            >
              {msg}
            </Text>
          </View>

          {/* OTP Input Fields */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '80%',
              marginBottom: hp(2),
            }}
          >
            <TextInput
              keyboardType="number-pad"
              style={{
                color: 'black',
                borderBottomColor: '#ccc',
                borderBottomWidth: 2,
                width: wp(12),
                height: hp(6),
                textAlign: 'center',
                fontSize: responsiveFontSize(18),
                fontWeight: '600',
              }}
              ref={ref_input1}
              onChangeText={(val: string) => {
                if (val.length > 0) {
                  setText1(val);
                  ref_input2.current?.focus();
                } else {
                  setText1('');
                }
              }}
              maxLength={1}
              value={Text1}
            />

            <TextInput
              keyboardType="number-pad"
              style={{
                color: 'black',
                borderBottomColor: '#ccc',
                borderBottomWidth: 2,
                width: wp(12),
                height: hp(6),
                textAlign: 'center',
                fontSize: responsiveFontSize(18),
                fontWeight: '600',
              }}
              ref={ref_input2}
              onChangeText={(val: string) => {
                if (val.length > 0) {
                  setText2(val);
                  ref_input3.current?.focus();
                } else {
                  setText2('');
                  ref_input1.current?.focus();
                }
              }}
              maxLength={1}
              value={Text2}
            />

            <TextInput
              keyboardType="number-pad"
              style={{
                color: 'black',
                borderBottomColor: '#ccc',
                borderBottomWidth: 2,
                width: wp(12),
                height: hp(6),
                textAlign: 'center',
                fontSize: responsiveFontSize(18),
                fontWeight: '600',
              }}
              ref={ref_input3}
              onChangeText={(val: string) => {
                if (val.length > 0) {
                  setText3(val);
                  ref_input4.current?.focus();
                } else {
                  setText3('');
                  ref_input2.current?.focus();
                }
              }}
              maxLength={1}
              value={Text3}
            />

            <TextInput
              keyboardType="number-pad"
              style={{
                color: 'black',
                borderBottomColor: '#ccc',
                borderBottomWidth: 2,
                width: wp(12),
                height: hp(6),
                textAlign: 'center',
                fontSize: responsiveFontSize(18),
                fontWeight: '600',
              }}
              ref={ref_input4}
              onChangeText={val => {
                if (val.length > 0) {
                  setText4(val);
                } else {
                  setText4('');
                  ref_input3.current?.focus();
                }
              }}
              maxLength={1}
              value={Text4}
            />
          </View>

          {/* Help Text */}
          <Text
            style={{
              color: '#666',
              fontSize: responsiveFontSize(12),
              textAlign: 'center',
              lineHeight: responsiveFontSize(16),
              paddingHorizontal: wp(2),
              marginBottom: hp(2),
            }}
          >
            Didn't receive? Please note that some times may have SMS
            restrictions. If you do not receive an SMS OTP, you can resend the
            code.
          </Text>

          {/* Resend Button */}
          <TouchableOpacity
            disabled={isEnable}
            style={{
              alignItems: 'center',
              paddingVertical: hp(1),
              marginBottom: hp(3),
            }}
            onPress={() => {
              Keyboard.dismiss();
              setText1('');
              setText2('');
              setText3('');
              setText4('');
              onResendOtp();
              resendOTP();
            }}
          >
            <Text
              style={{
                color: isEnable ? '#ccc' : 'black',
                fontSize: responsiveFontSize(14),
                fontWeight: '500',
              }}
            >
              Resend a new OTP{' '}
              {isEnable ? `in 00:${second < 10 ? `0${second}` : second}` : ''}
            </Text>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
              paddingHorizontal: wp(2),
            }}
          >
            <TouchableOpacity
              style={{
                borderWidth: 2,
                borderColor: 'black',
                paddingVertical: hp(1.5),
                paddingHorizontal: wp(8),
                alignItems: 'center',
                borderRadius: wp(2.5),
                flex: 1,
                marginRight: wp(2),
              }}
              onPress={() => {
                Keyboard.dismiss();
                onPressCancel();
              }}
            >
              <Text
                style={{
                  color: 'black',
                  fontWeight: '500',
                  fontSize: responsiveFontSize(16),
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: ColorFirst,
                paddingVertical: hp(1.5),
                paddingHorizontal: wp(8),
                alignItems: 'center',
                borderRadius: wp(2.5),
                flex: 1,
                marginLeft: wp(2),
              }}
              onPress={handleVerifyPress}
            >
              <Text
                style={{
                  color: 'white',
                  fontWeight: '500',
                  fontSize: responsiveFontSize(16),
                }}
              >
                VERIFY
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default OtpMsg;
