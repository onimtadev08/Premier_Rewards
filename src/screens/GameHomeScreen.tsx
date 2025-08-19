/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/self-closing-comp */
import React from 'react';
import { View, Text, StyleSheet, TouchableHighlight } from 'react-native';

import { GameHomeProps } from '../Components/Navigation';
import { MenuTextStyle } from '../Styles/Styles';
import Luckygame from '../images/svg/Luckygame.svg';

interface myState {}
class GameHomeScreen extends React.Component<GameHomeProps, myState> {
  constructor(props: GameHomeProps) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <View style={styles.container}>
        <TouchableHighlight
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          underlayColor={'transparent'}
          onPress={() =>
            this.props.navigation.navigate('LuckyBoxGameScreenLoading')
          }
        >
          <View
            style={{
              elevation: 50,
              alignItems: 'center',
            }}
          >
            <Luckygame
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.2,
                shadowRadius: 0.8,
              }}
              width={80}
              height={80}
            />
            <Text style={MenuTextStyle.main_Container}> Lucky Game</Text>
          </View>
        </TouchableHighlight>
        <TouchableHighlight
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          underlayColor={'transparent'}
          onPress={() => this.props.navigation.navigate('RocketGameScreen')}
        >
          <View
            style={{
              elevation: 50,
              alignItems: 'center',
            }}
          >
            <Luckygame
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.2,
                shadowRadius: 0.8,
              }}
              width={80}
              height={80}
            />
            <Text style={MenuTextStyle.main_Container}> RocketGameScreen</Text>
          </View>
        </TouchableHighlight>
        <TouchableHighlight
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          underlayColor={'transparent'}
          onPress={() => this.props.navigation.navigate('LuckySpinGameScreen')}
        >
          <View
            style={{
              elevation: 50,
              alignItems: 'center',
            }}
          >
            <Luckygame
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.2,
                shadowRadius: 0.8,
              }}
              width={80}
              height={80}
            />
            <Text style={MenuTextStyle.main_Container}>
              {' '}
              LuckySpinGameScreen
            </Text>
          </View>
        </TouchableHighlight>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default GameHomeScreen;
