/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, {useMemo, useState} from 'react';
import {Text, TouchableOpacity, View, StyleSheet, Platform} from 'react-native';
import FastImage from 'react-native-fast-image';
import {ThousandSeparator} from '../../../utilitis/utilities';
import {TotalWining} from '../gameModel/gameModel';

interface RecentWiningsProps {
  winings: TotalWining[];
  totalWinnings?: number;
  extraChanceSpins?: number[]; // Array of spin indices that were extra chances
}

const LuckySpinRecentWin: React.FC<RecentWiningsProps> = ({
  winings,
  totalWinnings = 0,
  extraChanceSpins = [],
}) => {
  const [isShowWin, setIsShowWin] = useState(true);

  // Memoize the recent winnings with proper safety checks for 3 spins
  const recentAmounts = useMemo(() => {
    const amounts = [0, 0, 0];
    const isExtraChance = [false, false, false];

    for (let i = 0; i < Math.min(3, winings.length); i++) {
      amounts[i] = winings[i]?.Amount ?? 0;
      isExtraChance[i] = extraChanceSpins.includes(i);
    }

    return {amounts, isExtraChance};
  }, [winings, extraChanceSpins]);

  const renderPickAmount = (amount: number, isExtra: boolean, idx: number) => {
    if (amount === 0 && !isExtra) {
      return '-';
    }

    if (isExtra) {
      return 'Free Chance';
    }

    return ThousandSeparator(amount.toString());
  };

  const getPickAmountStyle = (amount: number, isExtra: boolean) => {
    if (!isExtra) {
      return styles.pickAmountInactive;
    }

    if (isExtra) {
      return styles.pickAmountFreeChance;
    }

    return styles.pickAmountActive;
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentBox}>
        <FastImage
          source={require('../LuckyBoxGame/assets/dark_layer.png')}
          style={styles.contentDarkLayer}
          resizeMode="contain"
        />

        <View style={styles.picksHeaderRow}>
          <Text style={styles.pickLabel}>1st Spin</Text>
          <Text style={styles.pickLabel}>2nd Spin</Text>
          <Text style={styles.pickLabel}>3rd Spin</Text>
        </View>

        <View style={styles.picksRow}>
          {recentAmounts.amounts.map((amount, idx) => (
            <View key={idx} style={styles.pickContainer}>
              <Text
                style={[
                  styles.pickAmount,
                  getPickAmountStyle(amount, recentAmounts.isExtraChance[idx]),
                ]}>
                {renderPickAmount(
                  amount,
                  recentAmounts.isExtraChance[idx],
                  idx,
                )}
              </Text>
            </View>
          ))}
        </View>

        <FastImage
          source={require('../LuckyBoxGame/assets/recent_history_box_frame.png')}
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
    height: '100%',
  },
  frameImage: {
    zIndex: 1,
    height: '100%',
    width: '100%',
    position: 'absolute',
  },
  contentBox: {
    marginTop: -5,
    width: '100%',
    height: '100%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  contentDarkLayer: {
    height: '100%',
    width: '100%',
    position: 'absolute',
    borderRadius: 20,
  },
  totalWinningsContainer: {
    marginTop: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalWinningsLabel: {
    fontSize: 12,
    color: '#ffe46b',
    fontFamily: 'Koulen-Regular',
    textAlign: 'center',
  },
  totalWinningsAmount: {
    fontSize: 16,
    color: 'white',
    fontFamily: 'Koulen-Regular',
    fontWeight: 'bold',
    textAlign: 'center',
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
    margin: 10,
    fontSize: 18,
    color: '#ffe46b',
    textAlign: 'center',
    fontFamily: 'Koulen-Regular',
  },
  picksRow: {
    flexDirection: 'row',
    marginTop: -10,
    width: '80%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickContainer: {
    flex: 1,
    margin: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickAmount: {
    fontSize: 20,
    textAlign: 'center',
    fontFamily: 'Koulen-Regular',
  },
  pickAmountActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  pickAmountInactive: {
    color: '#666',
    fontStyle: 'italic',
  },
  pickAmountFreeChance: {
    color: '#FFD700', // Gold color for free chance
    fontWeight: 'bold',
    fontSize: 16, // Slightly smaller to fit "Free Chance"
  },
});

export default React.memo(LuckySpinRecentWin);
