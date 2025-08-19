/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect, useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import RoundButton from './RoundButton';
import {
  fetchMyCard,
  getPlayerStatus,
  getWallet,
  PlayerStatus,
} from '../api/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThousandSeparator } from '../utilitis/utilities';
import Login from '../images/svg/Login.svg';
import WalletSvg from '../images/svg/MywalletSvgwhite.svg';
import { CardText, CardValue } from '../Styles/Styles';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import MyCardComponent from './MyCardComponent';
import Loader from './Loader';
import { MainFont } from '../data/data';

interface myProps {
  onClick: () => void;
}

const CardHomeComponent: React.FC<myProps> = ({ onClick }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isMainLoading, setmainIsLoading] = useState(false);
  const [ExpireData, setExpireData] = useState('');
  const [MemberImg, setMemberImg] = useState('');
  const [MemberName, setMemberName] = useState('');
  const [showMyCard, setShowMyCard] = useState(false);
  const [cardName, setcardName] = useState('');
  const [MID, setMID] = useState('');
  const [CardTier, setCardTier] = useState('');
  const [resortDollers, setresortDollers] = useState('0');
  const [EardToday, setrEardTodays] = useState('0');
  const [dateTime, setdateTime] = useState('');
  const [loginType, setLoginType] = useState('0');

  useEffect(() => {
    const GetPlayerStatus = async () => {
      setIsLoading(true);

      try {
        const LogonType = await AsyncStorage.getItem('Method');
        console.log('LogonType:', LogonType);

        //const MID = await AsyncStorage.getItem('MID');
        if (LogonType === '0') {
          setMID('Guest');
          setCardTier(require('../images/Cards/classic.png'));
          setcardName('Classic');
          setdateTime(moment().format('DD/MM/YYYY'));
          setLoginType(LogonType);
        } else {
          const MID = await AsyncStorage.getItem('MID');
          const result: any = await getPlayerStatus();
          if (result.strRturnRes) {
            setMID(MID as string);
            setLoginType(LogonType);
            setCardTier(result.strCurrentURL_1);
            setcardName(result.strCurr_R);
            setdateTime(result.LastUpdateDateTime);
          }
        }
      } catch (error) {
        console.error('Error fetching player status:', error);
      } finally {
        setIsLoading(false);
      }
      try {
        const LoginType = await AsyncStorage.getItem('Method');
        if (LoginType === '0') {
          setExpireData('N/A');
          setMemberImg(require('../images/Cards/classic.png'));
          setMemberName('Guest');
          setLoginType(LoginType);
          setIsLoading(false);
        } else {
          const data = await getWallet();
          if (data) {
            setIsLoading(false);
            setresortDollers(
              ThousandSeparator(data.BallysCoins.toString() || '0'),
            );
            setrEardTodays(
              ThousandSeparator(data.BallysRuppes.toString() || '0'),
            );
          } else {
            setIsLoading(false);
          }
        }
      } catch (error) {
        console.error(error);
        setIsLoading(false);
      }
    };
    GetPlayerStatus();
  }, []);

  const getMyCard = useCallback(async () => {
    try {
      setmainIsLoading(true);

      const MID = (await AsyncStorage.getItem('MID')) as string;
      const memberName = (await AsyncStorage.getItem('strMName')) as string;
      const LoginType = (await AsyncStorage.getItem('Method')) as string;
      if (LoginType === '0') {
        setExpireData('N/A');
        setMemberImg(require('../images/signupimg.jpg'));
        setMemberName(memberName);
        setShowMyCard(true);
        setLoginType(LoginType);
        setIsLoading(false);
      } else {
        const result: any = await fetchMyCard(MID);

        if (result.strRturnRes) {
          setExpireData(moment(result.Exp).format('DD/MM/YYYY'));
          setMemberImg(`data:image/png;base64,${result.MImage}`);
          setMemberName(memberName);
          setShowMyCard(true);
        } else {
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setmainIsLoading(false);
    }
  }, []);

  const handleViewCardPress = useCallback(() => {
    getMyCard();
  }, [getMyCard]);

  const handleMyCardClose = () => {
    setShowMyCard(false);
  };

  const renderSkeletonLoader = () => (
    <SkeletonPlaceholder
      backgroundColor="#E1E9EE"
      highlightColor="#F2F8FC"
      speed={1200}
    >
      <View
        style={{
          marginTop: 20,
          width: '100%',
          backgroundColor: 'white',
          flexDirection: 'column',
        }}
      >
        {/* MID Skeleton - matches the MID text positioning */}
        <View
          style={{
            width: 120,
            height: 16,
            marginLeft: 15,
            marginBottom: 10,
          }}
        />

        {/* Main content row - matches the flexDirection: 'row' container */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Card Image Skeleton - matches FastImage container */}
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              marginStart: 20,
            }}
          >
            {/* Card image skeleton - matches FastImage dimensions */}
            <View
              style={{
                width: 180,
                height: 110,
                borderRadius: 8,
              }}
            />
          </View>

          {/* Values Skeleton - matches the text values container */}
          <View
            style={{
              flex: 1,
              height: '100%',
              marginStart: 40,
              marginTop: 10,
            }}
          >
            {/* Bally's Coins label */}
            <View style={{ width: 100, height: 16, marginBottom: 5 }} />
            {/* Bally's Coins value */}
            <View style={{ width: 80, height: 20, marginBottom: 10 }} />

            {/* Ballys Rupees label */}
            <View style={{ width: 100, height: 16, marginBottom: 5 }} />
            {/* Ballys Rupees value */}
            <View style={{ width: 80, height: 20 }} />
          </View>
        </View>

        {/* Bottom section - matches the bottom container */}
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            marginLeft: 15,
          }}
        >
          {/* Button Skeleton - matches the TouchableOpacity container */}
          <View style={{ flex: 1, marginBottom: 15 }}>
            <View
              style={{
                height: 100,
                borderRadius: 5,
                flex: 1,
              }}
            />
          </View>

          {/* Date Skeleton - matches the date text container */}
          <View style={{ flex: 1, marginStart: 15 }}>
            <View
              style={{
                width: 120,
                height: 14,
                marginLeft: 20,
              }}
            />
          </View>
        </View>
      </View>
    </SkeletonPlaceholder>
  );

  if (isLoading) {
    return renderSkeletonLoader();
  }

  return (
    <View
      style={{
        flex: 1,

        backgroundColor: 'white',
        flexDirection: 'column',
      }}
    >
      <View style={{ justifyContent: 'center' }}>
        <Text
          style={{
            width: '100%',
            color: '#5C5A5A',
            fontSize: 16,
            textAlign: 'left',
            marginLeft: 15,
            fontFamily: MainFont,
            fontWeight: 'bold',
            marginTop: 10,
          }}
        >
          {cardName} {MID}
        </Text>
      </View>
      <View
        style={{
          flex: 1,

          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          //marginTop: 5,
        }}
      >
        <View
          style={{
            flex: 1,

            alignItems: 'center',
            justifyContent: 'center',

            marginStart: 20,
          }}
        >
          <FastImage
            source={
              loginType === '0'
                ? require('../images/Cards/classic.png')
                : { uri: CardTier }
            }
            style={{
              width: 180,
              height: 110,
            }}
            resizeMode="contain"
          />

          <TouchableOpacity
            style={{
              position: 'absolute',
              alignItems: 'center',
              justifyContent: 'center',
              bottom: 10,
              backgroundColor: 'rgba(0,0,0,0.5)',
              paddingHorizontal: 8,
              paddingVertical: 16,
              borderRadius: 50,
              shadowColor: '#000',
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 5,
            }}
            onPress={handleViewCardPress}
            activeOpacity={0.8}
          >
            <Text
              style={{
                color: 'white',
                textAlign: 'center',
                fontSize: 11,
                fontWeight: 'bold',
                lineHeight: 14,
                fontFamily: MainFont,
              }}
            >
              {'VIEW \nE-CARD'}
            </Text>
          </TouchableOpacity>
        </View>
        <View
          style={{ flex: 1, height: '100%', marginStart: 40, marginTop: 10 }}
        >
          <Text style={[CardText.main_Container]}>BALLY'S COINS </Text>
          <Text style={CardValue.main_Container}>{resortDollers}</Text>
          <Text style={CardText.main_Container}>BALLY'S RUPEES </Text>
          <Text style={CardValue.main_Container}>{EardToday}</Text>
        </View>
      </View>
      <View
        style={{
          height: '25%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          // marginTop: 5,
          marginLeft: 10,
        }}
      >
        <View
          style={{
            flex: 1,
            width: '100%',
            marginBottom: 5,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            style={{
              marginTop: 5,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: '#8b7e64',
              flex: 1,
              borderRadius: 5,
              width: '100%',
            }}
            onPress={onClick}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WalletSvg width={18} height={18} />
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: MainFont,
                  marginLeft: 10,
                  fontSize: 16,
                  color: 'white',
                }}
              >
                VIEW MORE
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: 'gray',
              fontSize: 14,
              textAlign: 'left',
              marginLeft: 20,

              fontFamily: MainFont,
            }}
          >
            Date as of {dateTime}
          </Text>
        </View>
      </View>
      <MyCardComponent
        open={showMyCard}
        onClose={handleMyCardClose}
        cardImg={CardTier}
        memberImg={MemberImg}
        expireData={ExpireData}
        cardTier={cardName}
      />
      <Loader isShow={isMainLoading} />
    </View>
  );
};

export default React.memo(CardHomeComponent);
