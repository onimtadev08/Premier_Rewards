/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { Animated, Linking, Text, View } from 'react-native';
import { style } from '../Styles/Styles'; // Add RootStack import
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import MenuButtons from '../Components/MenuButtons';
import LoginComponent from '../Components/LoginComponent';
import OfferComponent from '../Components/OfferComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HomeScreenProps } from '../Components/Navigation';
import CardHomecomponent from '../Components/CardHomecomponent';
import MainMenu from '../Components/MainMenu';
import { MainFont } from '../data/data';

interface myStates {
  Mname: string;
  PlayerID: string;
  OpenMenu: boolean;
}

class HomeScreen extends React.Component<HomeScreenProps, myStates> {
  scaleAnim: Animated.Value;
  constructor(props: HomeScreenProps) {
    super(props);
    this.state = {
      Mname: 'Guest',
      PlayerID: '',
      OpenMenu: false,
    };
    this.scaleAnim = new Animated.Value(1); // <-- Initialize here
  }

  componentDidMount() {
    console.log(this.props);

    AsyncStorage.getItem('strMName').then(val => {
      if (val) {
        this.setState({
          Mname: val,
          PlayerID: this.props.route.params.PlayerID,
        });
      }
    });
  }

  handleClose = () => {
    Animated.timing(this.scaleAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => this.setState({ OpenMenu: false }));
  };

  performLogout = async (showSuccessMessage: boolean = true): Promise<void> => {
    try {
      AsyncStorage.setItem('Login', 'false', () => {
        // Navigate directly to splash screen

        AsyncStorage.removeItem('MID', () => {
          // Navigate directly to splash screen
          setTimeout(() => {
            this.props.navigation.replace('SplashScreen');
          }, 100);
        });
      });
    } catch (error) {}
  };

  handleMenu = (type: number) => {
    if (type === 1) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('SpaScreen');
    } else if (type === 2) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('PackagesScreen');
    } else if (type === 3) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('MyBookingsScreen');
    } else if (type === 4) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('RewardsLoyalityScreen');
    } else if (type === 5) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('EntertainmentScreen');
    } else if (type === 6) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('EntertainmentScreen');
    } else if (type === 8) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('Gaming');
    } else if (type === 9) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('TableLimits');
    } else if (type === 10) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('ResponsibleGaming', {
        PlayerID: this.state.PlayerID,
        Page: '1',
      });
    } else if (type === 11) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('TermsConditions', {
        PlayerID: this.state.PlayerID,
        Page: '2',
      });
    } else if (type === 13) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('AllBenefitsScreen');
    } else if (type === 14) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('RewardsLoyalityScreen');
    } else if (type === 15) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('HowToRedeemScreen');
    } else if (type === 16) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('WhereToRedeemScreen');
    } else if (type === 17) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('TransactionHistoryScreen');
    } else if (type === 18) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('AccountSettingsScreen');
    } else if (type === 19) {
      this.setState({ OpenMenu: false });
      this.performLogout();
    } else if (type === 21) {
      this.setState({ OpenMenu: false });
      this.props.navigation.navigate('GiftScreen');
    }
  };

  render() {
    return (
      <View style={style.main_Container}>
        <FastImage
          style={{ width: '100%', flex: 0.7 }}
          source={{
            uri: 'https://ballyscolombo.imgix.net/2022/11/Sky-with-stars_final.jpg?fit=crop&crop=center&auto=format&q=50&w=1000&h=450',
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
        <Text
          style={{
            width: '100%',
            color: '#363434',
            fontSize: 16,
            textAlign: 'left',
            marginTop: 10,
            marginLeft: 20,
            fontFamily: MainFont,
            fontWeight: 'bold',
          }}
        >
          Welcome, {this.state.Mname}
          {/* {this.props.route.params.PlayerID} */}
        </Text>
        <View style={{ paddingVertical: 10, backgroundColor: 'white' }}>
          <MenuButtons
            onClick={type => {
              if (type === 2) {
                this.props.navigation.navigate('TaxiScreen');
              } else if (type === 3) {
                this.props.navigation.navigate('GameHomeScreen');
              } else if (type === 4) {
                Linking.openURL(`https://ballysbet.com`);
              } else if (type === 5) {
                this.setState({ OpenMenu: true });
              }
            }}
          />
        </View>
        <View
          style={{
            width: '100%',
            flex: 1,
            shadowColor: '#000',
            shadowOffset: { width: 2, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 6,
            elevation: 50,
            paddingVertical: 20,
            paddingHorizontal: 20,
          }}
        >
          {this.state.PlayerID === '' ? (
            <LoginComponent
              onClick={() => {
                this.props.navigation.navigate('LoginScreen');
              }}
            />
          ) : (
            <CardHomecomponent
              onClick={() => {
                this.props.navigation.navigate('MyWallet');
              }}
            />
          )}
        </View>
        {/* <View style={{ height: 60, width: '100%' }}></View> */}
        <View
          style={{
            width: '100%',
            flex: 1,
            backgroundColor: 'white',
            paddingLeft: 20,
          }}
        >
          <OfferComponent />
        </View>
        <MainMenu
          open={this.state.OpenMenu}
          onClose={this.handleClose}
          onClick={type => this.handleMenu(type)}
        />
      </View>
    );
  }
}

export default React.memo(HomeScreen);
