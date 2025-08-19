/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ThousandSeparator } from '../../../../utilitis/utilities';

interface MyProps {
  winningAmount: number;
  isWin: boolean;
}

const TempWinningsComponent: React.FC<MyProps> = ({ winningAmount, isWin }) => {
  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <FastImage
          source={require('../assets/gif/win_box_frame.gif')}
          resizeMode={FastImage.resizeMode.contain}
          style={styles.image}
        />
        <View style={styles.textContainer}>
          {isWin && <Text style={styles.winText}>YOU WON</Text>}
          <Text style={styles.amountText}>
            {ThousandSeparator(winningAmount.toString())}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  innerContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '145%',
    height: '145%',
  },
  textContainer: {
    borderRadius: 10,
    position: 'absolute',
    width: '100%',
    height: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  winText: {
    width: '100%',
    color: '#ffe46b',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
  },
  amountText: {
    width: '100%',
    color: 'white',
    textAlign: 'center',

    fontSize: 25,
  },
});

export default React.memo(TempWinningsComponent);
