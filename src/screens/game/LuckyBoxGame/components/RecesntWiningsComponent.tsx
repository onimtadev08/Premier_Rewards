/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { useMemo, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import { TotalWining } from '../../gameModel/gameModel';
import FastImage from 'react-native-fast-image';
import { ThousandSeparator } from '../../../../utilitis/utilities';

interface RecentWiningsProps {
  winings: TotalWining[];
  totalWinnings?: number;
}

const RecesntWiningsComponent: React.FC<RecentWiningsProps> = ({
  winings,
  totalWinnings = 0, // Fixed: Moved to destructured parameter with default value
}) => {
  const [isShowWin, setIsShowWin] = useState(true);

  // Memoize the recent winnings with proper safety checks
  const recentAmounts = useMemo(
    () => [
      winings?.[0]?.Amount ?? 0,
      winings?.[1]?.Amount ?? 0,
      winings?.[2]?.Amount ?? 0,
    ],
    [winings],
  );

  return (
    <View style={styles.container}>
      <View style={styles.contentBox}>
        <FastImage
          source={require('../assets/dark_layer.png')}
          style={styles.contentDarkLayer}
          resizeMode="contain"
        />
        <View style={styles.headerRow}>
          <Text style={styles.totalWinningsText}>
            Total : {ThousandSeparator(totalWinnings.toString())}
          </Text>
        </View>
        {/* <View style={styles.SheaderRow}>
          <Text style={styles.headerText}>Recent Pick</Text>
        </View> */}
        <View style={styles.picksHeaderRow}>
          <Text style={styles.pickLabel}>1st Pick</Text>
          <Text style={styles.pickLabel}>2nd Pick</Text>
          <Text style={styles.pickLabel}>3rd Pick</Text>
        </View>
        <View style={styles.picksRow}>
          {recentAmounts.map((amount, idx) => (
            <Text key={idx} style={styles.pickAmount}>
              {ThousandSeparator(amount.toString())}
            </Text>
          ))}
        </View>
        <FastImage
          source={require('../assets/recent_history_box_frame.png')}
          style={styles.frameImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%', // Changed from 90% to 100%
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  absoluteCenter: {
    height: '100%',
    width: '100%',
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameImage: {
    zIndex: 3,
    height: '100%',
    width: '100%',
    position: 'absolute',
  },
  darkLayer: {
    height: '100%',
    width: '100%',
    position: 'absolute',
    zIndex: 1,
    borderRadius: 20,
  },
  recentPickButton: {
    top: 40,
    flex: 1,
    width: '100%',
    height: '40%',
    position: 'absolute',
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonImage: {
    width: '100%',
    height: '90%',
    marginTop: -30,
    position: 'absolute',
  },
  recentPickText: {
    flex: 3,
    fontSize: 20,
    color: 'white',
    marginTop: Platform.OS === 'android' ? -5 : -10,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    fontFamily: 'Koulen-Regular',
  },
  contentBox: {
    //marginTop: -5,
    width: '100%',
    height: '95%', // Changed from 85% to 95%
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  contentDarkLayer: {
    height: '100%',
    width: '95%',
    position: 'absolute',
    borderRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  SheaderRow: {
    marginTop: -10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 3,
    fontSize: 20,
    color: '#ffe46b',
    marginBottom: -20,
    textAlign: 'center',
    fontFamily: 'Koulen-Regular',
  },
  totalWinningsText: {
    // Added missing style for total winnings text
    fontSize: 18,
    color: 'white',
    marginTop: Platform.OS === 'ios' ? 10 : 12,
    textAlign: 'center',
    fontFamily: 'Koulen-Regular',
    fontWeight: 'bold',
  },
  picksHeaderRow: {
    flexDirection: 'row',
    width: '80%',
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickLabel: {
    flex: 1,
    margin: 5,
    fontSize: 14,
    color: '#ffe46b',
    textAlign: 'center',
  },
  picksRow: {
    flexDirection: 'row',
    marginTop: -10,
    width: '80%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickAmount: {
    flex: 1,
    margin: 5,
    fontSize: 14,
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default React.memo(RecesntWiningsComponent);
