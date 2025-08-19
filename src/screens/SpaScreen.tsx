import React from 'react';
import {
  Text,
  BackHandler,
  View,
  StyleSheet,
  Image,
  FlatList,
} from 'react-native';

import { ColorFirst } from '../data/data.tsx';
import MessageBox from '../Components/MessageBox.tsx';
import Loader from '../Components/Loader.tsx';

interface myStates {
  currentIndex: number;
  isLoading: boolean;
  showMessage: boolean;
  messageType: 'success' | 'error' | 'info' | 'confirmation';
  messageText: string;
  showOtpMsg: boolean;
  showApiSuccsess: boolean;
  showApiSuccsessMsg: string;
  SpaData: spa[];
}

interface spa {
  Name: string;
  NameColor: string;
  Image: any;
  Descripetion: string;
}

interface myProps {
  navigation: any;
  router: any;
}

class SpaScreen extends React.Component<myProps, myStates> {
  // Assuming navigation is passed as a prop
  navigation: any;
  backHandler: any;

  constructor(props: any) {
    super(props);
    this.state = {
      currentIndex: 0,
      isLoading: false,
      showMessage: false,
      messageType: 'info',
      messageText: '',
      showOtpMsg: false,
      showApiSuccsess: false,
      showApiSuccsessMsg: '',
      SpaData: [
        {
          Name: 'AYU BELLINESE SPA',
          NameColor: 'pink',
          Image: require('../../src/spa/ayu-spa.jpg'),
          Descripetion: '20% Discount\nat Ramada Hotel Spa',
        },
        {
          Name: '12 STAR SPA',
          NameColor: 'gold',
          Image: require('../../src/spa/12-star-spa.jpg'),
          Descripetion: '25% Discount\nOnly to Ballys Colombo\nMembers',
        },
        {
          Name: 'BELLINESE SPA',
          NameColor: ColorFirst,
          Image: require('../../src/spa/galleface-spa.jpg'),
          Descripetion: '25% Discount\nOnly to Ballys Colombo\nMembers',
        },
        {
          Name: 'SENSES SPA',
          NameColor: '#F78100',
          Image: require('../../src/spa/sense-spa.jpg'),
          Descripetion: '20% Discount\nOnly to Ballys Colombo\nMembers',
        },
      ],
    };
  }

  componentWillUnmount() {
    this.backHandler.remove();
  }

  // Fetches navigation reference and sets up interval on mount
  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );

    this.navigation = this.props.navigation; // Assuming you're using a class-based navigation solution
  }

  showMessageDialog = (
    type: 'success' | 'error' | 'info' | 'confirmation',
    message: string,
  ) => {
    this.setState({
      showMessage: true,
      messageType: type,
      messageText: message,
    });
  };

  // Helper method to hide message
  hideMessage = () => {
    this.setState({ showMessage: false });
  };

  // Handle message button press
  handleMessagePress = () => {
    this.hideMessage();
  };

  handleBackPress = () => {
    // Handle back button press logic here
    return true; // Prevent default back behavior
  };

  // Handles login button press and navigates to 'SignUp' screen
  handleLogin = () => {
    this.navigation.navigate('SignUp');
  };
  renderSpaItem = ({ item, index }: { item: spa; index: number }) => {
    return (
      <View key={index} style={{ margin: 20 }}>
        <View
          style={{
            flexDirection: 'row',
            borderRadius: 10,
            borderWidth: 2,
            borderColor: ColorFirst,
          }}
        >
          <Image
            source={item.Image}
            style={{
              width: 120,
              height: 120,
              borderTopLeftRadius: 10,
              borderBottomLeftRadius: 10,
            }}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: item.NameColor,
                textAlign: 'center',
                marginTop: 10,
                fontSize: 18,
              }}
            >
              {item.Name}
            </Text>
            <Text
              style={{ textAlign: 'center', color: 'black', marginTop: 10 }}
            >
              {item.Descripetion}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  render(): React.ReactNode {
    const styles = StyleSheet.create({
      container: {
        flex: 1,
        width: '100%',
      },
    });

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
          backgroundColor: 'white',
        }}
      >
        <View style={styles.container}>
          <FlatList
            style={{ marginBottom: 20 }}
            data={this.state.SpaData}
            renderItem={this.renderSpaItem}
          />

          <MessageBox
            visible={this.state.showMessage}
            message={this.state.messageText}
            type={this.state.messageType}
            onPress={this.handleMessagePress}
          />

          {this.state.isLoading ? (
            <Loader isShow={this.state.isLoading} />
          ) : null}
        </View>
      </View>
    );
  }
}

export default React.memo(SpaScreen);
