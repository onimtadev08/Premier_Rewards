import AsyncStorage from '@react-native-async-storage/async-storage';
import { Screens } from '../model/model';
import { Dimensions, Platform } from 'react-native';
const { height: screenHeight } = Dimensions.get('window');

export const Domain = 'https://api.ballyscolombo.com';

export const ColorFirst = '#8b7e64';
export const ColorSecond = '#eae1e3ff';
export const ColorTherd = '#38383a';
export const ColorFour = '#dedfd1';
export const MapKey = 'AIzaSyB_BzB6fWyeWJ7Rb9auA2CHOTPyzTZtvlM';

export const MainFont = 'ABC Arizona Flare Variable Unlicensed Trial';

export const checkLoginMethod = async () => {
  const LoginMethod = await AsyncStorage.getItem('Method');
  return LoginMethod;
};

// 'TermsConditionsDrawer',
export const generalScreens: Screens[] = [
  {
    key: 1,
    Name: 'Gaming',
    ScreenName: 'GamingScreen',
  },
  {
    key: 2,
    Name: 'Table Limits',
    ScreenName: 'TableLimitsScreen',
  },
  {
    key: 3,
    Name: 'Responsible Gaming',
    ScreenName: 'ResponsibleGaming',
  },
  {
    key: 4,
    Name: 'Terms & Conditions',
    ScreenName: 'TermsConditions',
  },
];
export const accountScreens: Screens[] = [
  {
    key: 1,
    Name: 'Profile',
    ScreenName: 'Profile',
  },
  {
    key: 2,
    Name: 'Account Settings',
    ScreenName: 'AccountSettingsScreen',
  },
  {
    key: 3,
    Name: 'Transaction History',
    ScreenName: 'TransactionHistoryScreen',
  },
  {
    key: 4,
    Name: 'Member Benifit',
    ScreenName: 'MemberBenifitScreen',
  },

  {
    key: 5,
    Name: 'Reward Loyality',
    ScreenName: 'RewardLoyalityScreen',
  },
  {
    key: 6,
    Name: 'How To Redeem',
    ScreenName: 'HowToRedeemScreen',
  },
  {
    key: 7,
    Name: 'Where To Redeem',
    ScreenName: 'WhereToRedeemScreen',
  },
];
export const mainHeight =
  Platform.OS === 'ios' ? screenHeight - 80 : screenHeight - 50;
export const mainMargin = Platform.OS === 'ios' ? 25 : 5;
