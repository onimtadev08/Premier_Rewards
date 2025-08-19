/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { useRef } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableHighlight,
  TouchableOpacity,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { Loginstyles } from '../Styles/Styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MainManuButton from './MainManuButton';
import Shop from '../images/svg/Shop.svg';
import Packages from '../images/svg/Packages.svg';
import Bookings from '../images/svg/MyBooking.svg';
import Event from '../images/svg/Event.svg';
import Dine from '../images/svg/Dine.svg';
import Gaming from '../images/svg/Gaming.svg';
import Table from '../images/svg/Table.svg';
import Responsible from '../images/svg/Responsible.svg';
import Terms from '../images/svg/Terms.svg';
import Profile from '../images/svg/Profile.svg';
import Benifit from '../images/svg/Benifit.svg';
import Rewardsloyality from '../images/svg/Rewardsloyality.svg';
import Redeem from '../images/svg/Redeem.svg';
import Where from '../images/svg/Where.svg';
import Transaction from '../images/svg/Transaction.svg';
import AccountSetting from '../images/svg/Accountsetting.svg';
import Setting from '../images/svg/Setting.svg';
import ContactUs from '../images/svg/ContactUs.svg';
import { Navigation } from 'react-native-feather';

const screenHeight = Dimensions.get('window').height;

interface myProps {
  open: boolean;
  onClose: () => void;
  onClick: (type: number) => void;
}

const MYcard: React.FC<myProps> = ({ open, onClose, onClick }) => {
  const refRBSheet = useRef<any>(null);

  React.useEffect(() => {
    if (open) {
      console.log('Opening RBSheet');

      refRBSheet.current?.open();
    } else {
      refRBSheet.current?.close();
    }
  }, [open]);

  return (
    <RBSheet
      ref={refRBSheet}
      //draggable={true}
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
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 60,
        }}
      >
        <View
          style={{
            width: '100%',
            height: '25%',
            backgroundColor: '#dedfd1',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={[Loginstyles.mainMenuText, { textAlign: 'center' }]}>
            DISCOVER PREMIER REWARDS CLUB
          </Text>

          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              flex: 1,
              marginTop: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MainManuButton
              title={'Spa'}
              onPress={() => {
                onClick(1);
              }}
              svg={Shop}
            />
            <MainManuButton
              title={'Packages'}
              onPress={() => {
                onClick(2);
              }}
              svg={Packages}
            />
            <MainManuButton
              title={'Bookings'}
              onPress={() => {
                onClick(3);
              }}
              svg={Bookings}
            />
          </View>
        </View>
        <View
          style={{
            width: '100%',
            height: '75%',

            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: 10,
          }}
        >
          <Text style={Loginstyles.mainMenuText}>SEE & DO</Text>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              flex: 1,
              marginTop: 10,
              alignItems: 'center',
              //justifyContent: 'center',
            }}
          >
            <MainManuButton
              title={'Shop'}
              onPress={() => {
                onClick(4);
              }}
              svg={Shop}
            />
            <MainManuButton
              title={'Leisure'}
              onPress={() => {
                onClick(5);
              }}
              svg={Packages}
            />
            <MainManuButton
              title={'Event'}
              onPress={() => {
                onClick(6);
              }}
              svg={Event}
            />
            <MainManuButton
              title={'Dine'}
              onPress={() => {
                onClick(7);
              }}
              svg={Dine}
            />
          </View>
          <Text style={[Loginstyles.mainMenuText, { paddingTop: 20 }]}>
            INFORMATIONS
          </Text>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              flex: 1,
              marginTop: 10,
              alignItems: 'center',
              //justifyContent: 'center',
            }}
          >
            <MainManuButton
              title={'Gaming'}
              onPress={() => {
                onClick(8);
              }}
              svg={Gaming}
            />

            <MainManuButton
              title={'Table \n Limits'}
              onPress={() => {
                onClick(9);
              }}
              svg={Table}
            />
            <MainManuButton
              title={'Responsible \n Gaming'}
              onPress={() => {
                onClick(10);
              }}
              svg={Responsible}
            />
            <MainManuButton
              title={'Terms & \n Conditions'}
              onPress={() => {
                onClick(11);
              }}
              svg={Terms}
            />
            <MainManuButton
              title={'Profile'}
              onPress={() => {
                onClick(12);
              }}
              svg={Profile}
            />
          </View>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              flex: 1,
              marginTop: 25,
              alignItems: 'center',
              //justifyContent: 'center',
            }}
          >
            <MainManuButton
              title={'Member \n Benefits'}
              onPress={() => {
                onClick(13);
              }}
              svg={Benifit}
            />

            <MainManuButton
              title={'Reward \n Loyalty'}
              onPress={() => {
                onClick(14);
              }}
              svg={Rewardsloyality}
            />
            <MainManuButton
              title={'How to \n Redeem'}
              onPress={() => {
                onClick(15);
              }}
              svg={Redeem}
            />
            <MainManuButton
              title={'Where to\n Redeem'}
              onPress={() => {
                onClick(16);
              }}
              svg={Where}
            />
            <MainManuButton
              title={'Gift Redeem'}
              onPress={() => {
                onClick(21);
              }}
              svg={Where}
            />
          </View>
          <Text style={[Loginstyles.mainMenuText, { paddingTop: 20 }]}>
            MY ACCOUNT
          </Text>
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              flex: 1,
              marginTop: 10,
              alignItems: 'center',
              //justifyContent: 'center',
            }}
          >
            <MainManuButton
              title={'Transaction \n History'}
              onPress={() => {
                onClick(17);
              }}
              svg={Transaction}
            />

            <MainManuButton
              title={'Account \n Settings'}
              onPress={() => {
                onClick(18);
              }}
              svg={AccountSetting}
            />
            <MainManuButton
              title={'Settings'}
              onPress={() => {
                onClick(19);
              }}
              svg={Setting}
            />
            <MainManuButton
              title={'Contact'}
              onPress={() => {
                onClick(20);
              }}
              svg={ContactUs}
            />
          </View>
          <View style={{ flex: 1 }}>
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
      </View>
    </RBSheet>
  );
};

export default React.memo(MYcard);
