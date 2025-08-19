/* eslint-disable react-native/no-inline-styles */
import React, { useRef } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableHighlight,
  Image,
  TouchableOpacity,
  Linking,
  NativeModules,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { Loginstyles } from '../Styles/Styles';
import FastImage from 'react-native-fast-image';
import { ColorTherd } from '../data/data';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenHeight = Dimensions.get('window').height;
const { WalletModule } = NativeModules;
interface myProps {
  open: boolean;
  onClose: () => void;
  cardImg: string;
  memberImg: string;
  expireData: string;
  cardTier: string;
}

const MYcard: React.FC<myProps> = ({
  open,
  onClose,
  cardImg,
  memberImg,
  expireData,
  cardTier,
}) => {
  const refRBSheet = useRef<any>(null);
  const [memberID, setMemberID] = React.useState<string | null>('');
  const [memberName, setMemberName] = React.useState<string | null>('');
  const [loginType, setloginType] = React.useState<string | null>('0');

  React.useEffect(() => {
    const fetchMemberData = async () => {
      const id = await AsyncStorage.getItem('MID');
      const name = await AsyncStorage.getItem('strMName');
      const loginType = await AsyncStorage.getItem('Method');
      setloginType(loginType);
      setMemberID(id);
      setMemberName(name);
    };
    fetchMemberData();
  }, []);

  React.useEffect(() => {
    if (open) {
      console.log('Opening RBSheet');

      refRBSheet.current?.open();
    } else {
      refRBSheet.current?.close();
    }
  }, [open]);

  const handleAddCard = async () => {
    try {
      const cardData = {
        cardImg,
      };
      const result = await WalletModule.addCardToWallet(cardData);
      console.log('Card added successfully:', result);
      // Handle success, e.g., show a confirmation message
    } catch (error) {
      console.error('Error adding card to Wallet:', error);
      // Handle error, e.g., display an error message
    }
  };
  return (
    <RBSheet
      ref={refRBSheet}
      draggable={true}
      dragOnContent={true}
      useNativeDriver={false}
      height={screenHeight * 0.9}
      openDuration={250}
      closeDuration={250}
      customStyles={{
        container: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        },
        wrapper: {
          backgroundColor: 'transparent',
        },
      }}
      customModalProps={{
        animated: true,
        animationType: 'slide',
        statusBarTranslucent: true,
      }}
      customAvoidingViewProps={{
        enabled: true,
      }}
      onClose={onClose}
    >
      <View
        style={{ height: '100%', width: '100%', backgroundColor: '#f8f9fa' }}
      >
        <View
          style={{
            width: '90%',
            flex: 1,
            margin: 20,

            borderRadius: 20,

            position: 'relative',
            justifyContent: 'center',
            // 3D Card Effects
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 10,
            },
            shadowOpacity: 0.1,
            shadowRadius: 20,
            elevation: 25,
            // Gradient-like border effect
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.3)',
          }}
        >
          <Text
            style={{
              color: 'black',
              fontSize: 28,
              fontWeight: 'bold',
              textAlign: 'center',
              fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            }}
          >
            {cardTier}
          </Text>
          <FastImage
            source={
              loginType === '0'
                ? require('../images/Cards/classic.png')
                : { uri: cardImg }
            }
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 10,
            }}
            resizeMode="contain"
          />

          {/* Member ID and Name - bottom left */}
          <View
            style={{
              position: 'absolute',
              justifyContent: 'center',
              left: 40,
              bottom: 10,
            }}
          >
            <Text
              style={{
                color: 'white',
                fontSize: 14,
                fontWeight: 'bold',
              }}
            >
              {memberID}
            </Text>
            <Text
              style={{
                color: 'white',
                fontSize: 14,
                fontWeight: 'bold',
              }}
            >
              {memberName && memberName.length > 20
                ? memberName.slice(0, 20) + '\n' + memberName.slice(20)
                : memberName}
            </Text>
          </View>

          {/* Member Image and Expire Date - bottom right */}
          <View
            style={{
              position: 'absolute',
              right: 40,
              bottom: 10,
              alignItems: 'flex-end',
            }}
          >
            <View>
              <FastImage
                style={{
                  width: 100,
                  height: 100,
                  alignItems: 'flex-end',
                  marginBottom: 20,
                }}
                source={{ uri: memberImg }}
                resizeMode="cover"
              />
              <Text
                style={{
                  width: '100%',
                  color: 'white',
                  fontSize: 13,
                  textAlign: 'center',
                  fontWeight: 'bold',
                }}
              >
                Exp: {expireData}
              </Text>
            </View>
          </View>
        </View>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            style={{
              height: 150,
              width: 150,
              marginTop: 20,
              alignItems: 'center',
            }}
            source={require('../images/whatAppMsg.png')}
          />
          <Text style={{ color: 'black', marginTop: 20 }}>
            24 HOURS GAMBLING COUNSELING HOTLINE
          </Text>
          <TouchableOpacity
            onPress={() => {
              Linking.openURL('tel:${94112460460}');
            }}
          >
            <Text
              style={{
                color: 'black',
                marginBottom: 20,
                fontSize: 20,
                fontWeight: 'bold',
              }}
            >
              +94 112 460 460
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 60,
          }}
        >
          <TouchableHighlight
            style={Loginstyles.closeButton}
            onPress={() => {
              refRBSheet.current?.close();
            }}
          >
            <Text style={Loginstyles.closeButtonText}>✕</Text>
          </TouchableHighlight>
        </View>
      </View>
    </RBSheet>
  );
};

export default React.memo(MYcard);
