/* eslint-disable react/no-unstable-nested-components */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import {
  BottomTabScreenProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import {
  CompositeScreenProps,
  createNavigationContainerRef,
  NavigationContainer,
  RouteProp,
  useRoute,
  CommonActions,
} from '@react-navigation/native';
import MyWalletScreen from '../screens/MyWalletScreen';
import { View } from 'react-native';
import MyCardScreen from '../screens/MyCardScreen';
import MessagesScreen from '../screens/MessagesScreen';

import MywalletSvg from '../images/svg/MywalletSvg.svg';
import Mycard from '../images/svg/Mycard.svg';
import Messages from '../images/svg/Messages.svg';
import Myhost from '../images/svg/Myhost.svg';
import Home from '../images/svg/Home.svg';
import { BottomIconstyle } from '../Styles/Styles';
import LoginScreen from '../screens/LoginScreen';
import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import TaxiScreen from '../screens/Taxi/TaxiScreen';
import { ColorFirst, ColorSecond } from '../data/data';
import BackButton from './BackButton';
import ActiviyScreen from '../screens/Taxi/ActiviyScreen';
import TaxiLoadingScreen from '../screens/Taxi/TaxiLoadingScreen';
import MyHost from '../screens/MyHost';
import MemberBenefitsScreen from '../screens/MemberBenefitsScreen';
import EntertainmentScreen from '../screens/EntertainmentScreen';
import SinglePageDetailsScreen from '../screens/SinglePageDetailsScreen';
import GamingScreen from '../screens/GamingScreen';
import TableLimitsScreen from '../screens/TableLimitsScreen';
import RewardsLoyalityScreen from '../screens/RewardsLoyalityScreen';
import HowToRedeemScreen from '../screens/HowToRedeemScreen';
import WhereToRedeemScreen from '../screens/WhereToRedeemScreen';
import SpaScreen from '../screens/SpaScreen';
import TransactionHistoryScreen from '../screens/TransactionHistoryScreen';
import AccountSettingsScreen from '../screens/AccountSettingsScreen';
import ChangeEmailScreen from '../screens/ChangeEmailScreen';
import ChangePinScreen from '../screens/ChangePinScreen';
import TaxiAllocationModel from './TaxiAllocationModel';
import SignUpScreen from '../screens/SignUpScreen';
import EyeDetectScreen from '../screens/EyeDetectScreen';

import { HeaderTitle } from '@react-navigation/elements';
import RewardsHistoryScreen from '../screens/RewardsHistoryScreeen';
import LuckyBoxGameScreenLoading from '../screens/game/LuckyBoxGame/screens/LuckyBoxGameScreenLoading';
import LuckyBoxGameScreen from '../screens/game/LuckyBoxGame/screens/LuckyBoxGameScreen';
import RocketGameScreen from '../screens/game/LuckyRocketGame/screens/RocketGameScreen';
import LuckySpinGameScreen from '../screens/game/LuckySpinGameScreen';
import AllBenifitsScreen from '../screens/AllBenifitsScreen';
import GameHomeScreen from '../screens/GameHomeScreen';
import PackagesScreen from '../screens/PackagesScreen';
import ChipBuyingScreen from '../screens/ChipBuyingScreen';
import MyBookings from '../screens/MyBookings';
import GiftScreen from '../screens/GiftScreen';
import TaxiDetailsScreen from '../screens/Taxi/TaxiDetailsScreen';

export type RootStack = {
  SplashScreen: undefined;
  HomeScreen: { PlayerID: string };
  LoginScreen: undefined;
  SignUpScreen: undefined;
  EyeDetectScreen?: {
    onGoBack?: (value: { Img: string; ImgApi: string }) => void;
    AA?: string;
  };
};

export type BottomStack = {
  Home: { PlayerID: string };
  MyCard: undefined;
  MyWallet: undefined;
  Messages: undefined;
  MyHosts: undefined;
  TaxiScreen: undefined;
  EntertainmentScreen: undefined;
  TermsConditions: { PlayerID: string; Page: string };
  ResponsibleGaming: { PlayerID: string; Page: string };
  Gaming: undefined;
  TableLimits: undefined;
  RewardsLoyalityScreen: undefined;
  HowToRedeemScreen: undefined;
  WhereToRedeemScreen: undefined;
  SpaScreen: undefined;
  TransactionHistoryScreen: undefined;
  AccountSettingsScreen: undefined;
  GameHomeScreen: undefined;
  AllBenefitsScreen: undefined;
  PackagesScreen: undefined;
  MyBookingsScreen: undefined;
  GiftScreen: undefined;
};

export type MyWalletStack = {
  MyWalletScreen: undefined;
  MemberBenefitsScreen: { CardImg: string; CardName?: string };
  TransactionHistoryScreen: undefined;
  RewardsHistoryScreen: undefined;
  ChipBuyingScreen: { AccountValue: string; screenType: number };
};

export type GamingPagesStack = {
  Gaming: undefined;
  SinglePageDetailsScreen: { PlayerID: string; Page: string; back: string };
};

export type TaxiStack = {
  TaxiScreen: undefined;
  ActivityScreen: undefined;
  TaxiLoadingScreen: { rideID?: string };
  TaxiDetailsScreen: { newBooking: [] };
};

export type AccountSettingsStack = {
  AccountSettingsScreen: undefined;
  ChangeEmailScreen: undefined;
  ChangePinScreen: undefined;
};

export type GameScreensStack = {
  GameHomeScreen: undefined;
  LuckyBoxGameScreenLoading: undefined;
  LuckyBoxGameScreen: undefined;
  RocketGameScreen: undefined;
  LuckySpinGameScreen: undefined;
};

export type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomStack, 'Home'>,
  StackScreenProps<RootStack>
>;

export type MemberBenefitsProps = StackScreenProps<
  MyWalletStack,
  'MemberBenefitsScreen'
>;

export type RewardsHistoryProps = StackScreenProps<
  MyWalletStack,
  'RewardsHistoryScreen'
>;

export type SinglePageDetailsScreenProps = StackScreenProps<
  GamingPagesStack,
  'SinglePageDetailsScreen'
>;

export type ChipBuyingScreenProps = StackScreenProps<
  MyWalletStack,
  'ChipBuyingScreen'
>;

export type TaxiLoadingProps = StackScreenProps<TaxiStack, 'TaxiLoadingScreen'>;

export type ActivityProps = StackScreenProps<TaxiStack, 'ActivityScreen'>;

export type TaxiDetailsProps = StackScreenProps<TaxiStack, 'TaxiDetailsScreen'>;

export type ChangeEmailProps = StackScreenProps<
  AccountSettingsStack,
  'ChangeEmailScreen'
>;

export type ChangePinProps = StackScreenProps<
  AccountSettingsStack,
  'ChangePinScreen'
>;

export type MyWalletScreenProps = CompositeScreenProps<
  StackScreenProps<MyWalletStack, 'MyWalletScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type TaxiProps = CompositeScreenProps<
  StackScreenProps<TaxiStack, 'TaxiScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type GamingProps = CompositeScreenProps<
  StackScreenProps<GamingPagesStack, 'Gaming'>,
  BottomTabScreenProps<BottomStack>
>;

export type AccountSettingsProps = CompositeScreenProps<
  StackScreenProps<AccountSettingsStack, 'AccountSettingsScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type GameHomeProps = CompositeScreenProps<
  StackScreenProps<GameScreensStack, 'GameHomeScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type LuckyBoxLoadingProps = CompositeScreenProps<
  StackScreenProps<GameScreensStack, 'LuckyBoxGameScreenLoading'>,
  BottomTabScreenProps<BottomStack>
>;

export type LuckyBoxGameProps = CompositeScreenProps<
  StackScreenProps<GameScreensStack, 'LuckyBoxGameScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type RocketGameProps = CompositeScreenProps<
  StackScreenProps<GameScreensStack, 'RocketGameScreen'>,
  BottomTabScreenProps<BottomStack>
>;

export type LuckySpinGameProps = CompositeScreenProps<
  StackScreenProps<GameScreensStack, 'LuckySpinGameScreen'>,
  BottomTabScreenProps<BottomStack>
>;

const MyWalletStackNavigator = createNativeStackNavigator<MyWalletStack>();
const TaxiStackNavigator = createNativeStackNavigator<TaxiStack>();
const GamingPagesStackNavigator =
  createNativeStackNavigator<GamingPagesStack>();
const AccountSettingsStackNavigator =
  createNativeStackNavigator<AccountSettingsStack>();
const GameScreensStackNavigator =
  createNativeStackNavigator<GameScreensStack>();
const Stack = createNativeStackNavigator<RootStack>();
const BottomStack = createBottomTabNavigator<BottomStack>();

export const navigationRef = createNavigationContainerRef<RootStack>();

// Helper function to navigate to login with proper cleanup
export const navigateToLogin = () => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'LoginScreen' }],
      }),
    );
  }
};

// Helper function to navigate to home
export const navigateToHome = (PlayerID: string) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'HomeScreen', params: { PlayerID } }],
      }),
    );
  }
};

const MyWalletStackNavigation = React.memo(() => {
  return (
    <MyWalletStackNavigator.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <MyWalletStackNavigator.Screen
        name="MyWalletScreen"
        component={MyWalletScreen}
      />
      <MyWalletStackNavigator.Screen
        name="MemberBenefitsScreen"
        component={MemberBenefitsScreen}
      />
      <MyWalletStackNavigator.Screen
        name="TransactionHistoryScreen"
        component={TransactionHistoryScreen}
        options={{
          headerTitle: 'Transaction History',

          headerStyle: { backgroundColor: ColorFirst },
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
          },
          headerTintColor: 'white',
        }}
      />
      <MyWalletStackNavigator.Screen
        name="RewardsHistoryScreen"
        component={RewardsHistoryScreen}
        options={{
          headerTitle: 'Rewards History',

          headerStyle: { backgroundColor: ColorFirst },
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
          },
          headerTintColor: 'white',
        }}
      />
      <MyWalletStackNavigator.Screen
        name="ChipBuyingScreen"
        component={ChipBuyingScreen}
        options={{
          headerTitle: 'My Wallet',

          headerStyle: { backgroundColor: ColorFirst },
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
          },
          headerTintColor: 'white',
        }}
      />
    </MyWalletStackNavigator.Navigator>
  );
});

const GamingPagesStackNavigation = React.memo(() => {
  return (
    <GamingPagesStackNavigator.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <GamingPagesStackNavigator.Screen
        name="Gaming"
        component={GamingScreen}
      />
      <GamingPagesStackNavigator.Screen
        name="SinglePageDetailsScreen"
        component={SinglePageDetailsScreen}
      />
    </GamingPagesStackNavigator.Navigator>
  );
});

const TaxiStackNavigation = React.memo(() => {
  return (
    <TaxiStackNavigator.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <TaxiStackNavigator.Screen name="TaxiScreen" component={TaxiScreen} />
      <TaxiStackNavigator.Screen
        name="ActivityScreen"
        component={ActiviyScreen}
      />
      <TaxiStackNavigator.Screen
        name="TaxiLoadingScreen"
        component={TaxiLoadingScreen}
      />
      <TaxiStackNavigator.Screen
        name="TaxiDetailsScreen"
        component={TaxiDetailsScreen}
      />
    </TaxiStackNavigator.Navigator>
  );
});

const AccountSettingStackNavigation = React.memo(() => {
  return (
    <AccountSettingsStackNavigator.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AccountSettingsStackNavigator.Screen
        name="AccountSettingsScreen"
        component={AccountSettingsScreen}
      />
      <AccountSettingsStackNavigator.Screen
        name="ChangeEmailScreen"
        component={ChangeEmailScreen}
      />
      <AccountSettingsStackNavigator.Screen
        name="ChangePinScreen"
        component={ChangePinScreen}
      />
    </AccountSettingsStackNavigator.Navigator>
  );
});

const GamingHomeStackNavigation = React.memo(() => {
  return (
    <GameScreensStackNavigator.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <GameScreensStackNavigator.Screen
        name="GameHomeScreen"
        component={GameHomeScreen}
      />
      <GameScreensStackNavigator.Screen
        name="LuckyBoxGameScreenLoading"
        component={LuckyBoxGameScreenLoading}
      />
      <GameScreensStackNavigator.Screen
        name="LuckyBoxGameScreen"
        component={LuckyBoxGameScreen}
        options={{
          headerShown: false,
        }}
      />
      <GameScreensStackNavigator.Screen
        name="RocketGameScreen"
        component={RocketGameScreen}
      />
      <GameScreensStackNavigator.Screen
        name="LuckySpinGameScreen"
        component={LuckySpinGameScreen}
      />
    </GameScreensStackNavigator.Navigator>
  );
});

const HeaderLeftButton = React.memo(() => {
  return <BackButton />;
});

const BottomNavigation = React.memo(({ badge }: { badge: number }) => {
  type HomeScreenProp = RouteProp<RootStack, 'HomeScreen'>;

  const route = useRoute<HomeScreenProp>();
  const { PlayerID } = route.params || { PlayerID: '' }; // Add fallback to prevent crash

  return (
    <BottomStack.Navigator
      screenOptions={{
        headerShown: false,
        lazy: true,
      }}
    >
      <BottomStack.Screen
        name="Home"
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: ColorFirst,
            alignItems: 'center',
            justifyContent: 'center',
          },
          headerTitleAlign: 'center',
          headerTitle: '   Premier Rewards Club',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            alignSelf: 'center',
          },
          tabBarLabelStyle: BottomIconstyle.main_Container,
          tabBarIcon: ({ focused, size }) => {
            return (
              <View>
                <Home
                  width={focused ? size + 5 : size - 1}
                  height={focused ? size + 5 : size - 1}
                />
              </View>
            );
          },
        }}
        initialParams={{ PlayerID: PlayerID }}
        component={HomeScreen}
      />
      <BottomStack.Screen
        name="MyCard"
        options={{
          tabBarLabelStyle: BottomIconstyle.main_Container,
          tabBarIcon: ({ focused, size }) => {
            return (
              <View>
                <Mycard
                  width={focused ? size + 5 : size - 1}
                  height={focused ? size + 5 : size - 1}
                />
              </View>
            );
          },
        }}
        component={MyCardScreen}
      />
      <BottomStack.Screen
        name="MyWallet"
        options={{
          title: 'My Wallet',
          headerLeft: () => <HeaderLeftButton />,
          headerShown: true,
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: ColorFirst },
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          tabBarLabelStyle: {
            ...BottomIconstyle.main_Container,
            marginTop: 10,
          },
          tabBarIcon: ({ focused, size }) => {
            return (
              <View>
                <MywalletSvg
                  width={focused ? size + 5 : size + 2}
                  height={focused ? size + 5 : size + 2}
                />
              </View>
            );
          },
        }}
        component={MyWalletStackNavigation}
      />
      <BottomStack.Screen
        name="Messages"
        options={{
          tabBarLabelStyle: BottomIconstyle.main_Container,
          tabBarIcon: ({ focused, size }) => {
            return (
              <View>
                <Messages
                  width={focused ? size + 5 : size - 1}
                  height={focused ? size + 5 : size - 1}
                />
              </View>
            );
          },
        }}
        component={MessagesScreen}
      />
      <BottomStack.Screen
        name="MyHosts"
        options={{
          title: 'My Hosts',
          headerLeft: () => <HeaderLeftButton />,
          headerShown: true,
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: ColorFirst },
          tabBarLabelStyle: BottomIconstyle.main_Container,
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          tabBarIcon: ({ focused, size }) => {
            return (
              <View>
                <Myhost
                  width={focused ? size + 5 : size - 1}
                  height={focused ? size + 5 : size - 1}
                />
              </View>
            );
          },
          tabBarBadge: badge > 0 ? badge : undefined,
        }}
        component={MyHost}
      />
      <BottomStack.Screen
        name="TaxiScreen"
        options={{
          tabBarStyle: { display: 'none' },
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'My Taxi',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={TaxiStackNavigation}
      />
      <BottomStack.Screen
        name="EntertainmentScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Event',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={EntertainmentScreen}
      />
      <BottomStack.Screen
        name="TermsConditions"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Terms & Conditions',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={SinglePageDetailsScreen}
        initialParams={{ PlayerID: '', Page: '' }}
      />
      <BottomStack.Screen
        name="ResponsibleGaming"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Responsible Gaming',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={SinglePageDetailsScreen}
        initialParams={{ PlayerID: '', Page: '' }}
      />
      <BottomStack.Screen
        name="Gaming"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Gaming',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={GamingPagesStackNavigation}
      />
      <BottomStack.Screen
        name="TableLimits"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Table Limits',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={TableLimitsScreen}
      />
      <BottomStack.Screen
        name="RewardsLoyalityScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Rewards Loyalty',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={RewardsLoyalityScreen}
      />
      <BottomStack.Screen
        name="HowToRedeemScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'How To Redeem',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={HowToRedeemScreen}
      />
      <BottomStack.Screen
        name="WhereToRedeemScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Where To Redeem',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={WhereToRedeemScreen}
      />
      <BottomStack.Screen
        name="SpaScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Spa',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={SpaScreen}
      />
      <BottomStack.Screen
        name="TransactionHistoryScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Transaction History',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={TransactionHistoryScreen}
      />
      <BottomStack.Screen
        name="AccountSettingsScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Account Settings',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={AccountSettingStackNavigation}
      />
      <BottomStack.Screen
        name="GameHomeScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          tabBarStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Lucky Games',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={GamingHomeStackNavigation}
      />
      <BottomStack.Screen
        name="AllBenefitsScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          tabBarStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Member Benefits',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={AllBenifitsScreen}
      />
      <BottomStack.Screen
        name="PackagesScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'Packages',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={PackagesScreen}
      />
      <BottomStack.Screen
        name="MyBookingsScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'My Bookings',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
            width: '100%',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={MyBookings}
      />
      <BottomStack.Screen
        name="GiftScreen"
        options={{
          headerLeft: () => <HeaderLeftButton />,
          tabBarItemStyle: { display: 'none' },
          headerShown: true,
          headerStyle: { backgroundColor: ColorFirst },
          headerTitle: 'My Offers Redeem',
          headerTitleStyle: {
            fontFamily: 'ABC Arizona Flare Variable Unlicensed Trial',
            fontWeight: 'bold',
            fontSize: 20,
            color: 'white',
            textAlign: 'center',
          },
          headerTitleAlign: 'center',
          headerTintColor: 'white',
          popToTopOnBlur: false,
        }}
        component={GiftScreen}
      />
    </BottomStack.Navigator>
  );
});

function Navigation({ badge }: { badge: number }) {
  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        console.log('Navigation container is ready');
      }}
      onStateChange={state => {
        if (__DEV__) {
          console.log('Navigation state changed:', state?.routeNames);
        }
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
        }}
        initialRouteName="SplashScreen"
      >
        <Stack.Screen
          name="SplashScreen"
          component={SplashScreen}
          options={{
            gestureEnabled: false,
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="HomeScreen"
          children={() => <BottomNavigation badge={badge} />}
          options={{
            gestureEnabled: false,
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="LoginScreen"
          component={LoginScreen}
          options={{
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="SignUpScreen"
          component={SignUpScreen}
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: ColorFirst },
            headerTitle: 'Sign Up',
            headerBackButtonDisplayMode: 'minimal',
            headerTintColor: 'white',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="EyeDetectScreen"
          component={EyeDetectScreen}
          options={{
            animation: 'fade',
            gestureEnabled: true,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default Navigation;
