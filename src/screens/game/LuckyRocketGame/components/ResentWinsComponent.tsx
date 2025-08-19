/* eslint-disable react/no-unstable-nested-components */
// ResentWinsComponent.js - Enhanced with correct table layout for crash game
/* eslint-disable react-native/no-inline-styles */
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React, { useState, useEffect, useRef } from 'react';
import {
  FlatList,
  Text,
  TouchableOpacity,
  View,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import { ColorFirst, ColorFour, ColorSecond } from '../../../../data/data';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

interface GameRecord {
  id: number;
  multiplier: number; // This is the ODD (crash multiplier)
  betAmount: number; // This is the BET
  winAmount: number; // This is the WIN
  cashOutAt: number | null; // This is the BIT (player's cash out multiplier)
  result: 'win' | 'loss';
  timestamp: string;
}

interface myProps {
  gameHistory: GameRecord[];
  onExpandChange: (expanded: boolean) => void;
}

const RecentWinsComponent: React.FC<myProps> = ({
  gameHistory,
  onExpandChange,
}) => {
  const [isShow, setIsShow] = useState<boolean>(false);
  const animatedHeight = useRef(new Animated.Value(56)).current;

  // Animate the expansion/collapse and notify parent
  useEffect(() => {
    const targetHeight = isShow
      ? Platform.OS === 'ios'
        ? 220
        : 320 // Different expanded heights
      : Platform.OS === 'ios'
      ? 46
      : 50; // Different collapsed heights

    Animated.timing(animatedHeight, {
      toValue: targetHeight + 5,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setTimeout(() => {
      onExpandChange(isShow);
    }, 50);
  }, [isShow, onExpandChange, animatedHeight]);

  const TableHeader = () => (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: ColorFirst,
        paddingVertical: 6,
        paddingHorizontal: 5,
        borderRadius: 5,
        marginBottom: 5,
      }}
    >
      <Text style={[styles.headerText, { flex: 1.2 }]}>Time</Text>
      <Text style={[styles.headerText, { flex: 0.8 }]}>ODD</Text>
      <Text style={[styles.headerText, { flex: 0.8 }]}>BID</Text>
      <Text style={[styles.headerText, { flex: 0.8 }]}>BET</Text>
      <Text style={[styles.headerText, { flex: 1 }]}>WIN</Text>
    </View>
  );

  const TableRow = ({ item, index }: { item: GameRecord; index: number }) => (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: index % 2 === 0 ? ColorFirst : '#8b6464',
        paddingVertical: 8,
        paddingHorizontal: 5,
        borderRadius: 3,
        marginBottom: 2,
      }}
    >
      {/* Time */}
      <Text style={[styles.cellText, { flex: 1.2 }]} numberOfLines={1}>
        {item.timestamp}
      </Text>

      {/* ODD - The multiplier at which rocket crashed */}
      <Text
        style={[styles.cellText, { flex: 0.8, color: '#FF6B35' }]}
        numberOfLines={1}
      >
        {item.multiplier.toFixed(2)}x
      </Text>

      {/* BIT - The multiplier at which player cashed out */}
      <Text
        style={[
          styles.cellText,
          {
            flex: 0.8,
            color: item.cashOutAt ? '#4CAF50' : '#F44336',
          },
        ]}
        numberOfLines={1}
      >
        {item.cashOutAt ? `${item.cashOutAt.toFixed(2)}x` : '0'}
      </Text>

      {/* BET - Amount wagered */}
      <Text style={[styles.cellText, { flex: 0.8 }]} numberOfLines={1}>
        {item.betAmount.toLocaleString()}
      </Text>

      {/* WIN - Amount won */}
      <Text
        style={[
          styles.cellText,
          { flex: 1, color: item.winAmount > 0 ? '#4CAF50' : '#F44336' },
        ]}
        numberOfLines={1}
      >
        {item.winAmount > 0 ? item.winAmount.toFixed(2) : '0'}
      </Text>
    </View>
  );

  const EmptyState = () => (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MaterialIcons name="history" size={30} color="#666" />
      <Text
        style={{
          color: '#666',
          fontSize: 12,

          textAlign: 'center',
        }}
      >
        No game history yet{'\n'}Start playing to see your results!
      </Text>
    </View>
  );

  // Calculate simplified statistics
  const totalGames = gameHistory.length;
  const totalBet = gameHistory.reduce((sum, game) => sum + game.betAmount, 0);
  const totalWinnings = gameHistory.reduce(
    (sum, game) => sum + game.winAmount,
    0,
  );

  return (
    <Animated.View
      style={{
        marginRight: 10,
        marginLeft: 10,
        borderWidth: 2,
        borderColor: '#000',
        borderRadius: 10,
        backgroundColor: ColorFour,
        height: animatedHeight,
        overflow: 'hidden',
        marginBottom: 10,
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 5,
        }}
      >
        <Text
          style={{
            color: 'black',
            fontSize: 14,
            fontWeight: 'bold',
            marginLeft: 15,
            flex: 1,
          }}
        >
          Recent Boom
        </Text>
        <TouchableOpacity
          style={{
            marginRight: 20,
            backgroundColor: '#36105A',
            borderRadius: 5,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
          onPress={() => {
            setIsShow(!isShow);
          }}
        >
          <FontAwesome6
            name={isShow ? 'xmark' : 'circle-up'}
            size={15}
            color={'white'}
            iconStyle="solid"
          />
        </TouchableOpacity>
      </View>

      {/* Expanded Content */}
      {isShow && (
        <View style={{ flex: 1, paddingHorizontal: 10, paddingBottom: 5 }}>
          {/* Statistics Row */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#36105A',
              padding: Platform.OS === 'ios' ? 8 : 10,
              borderRadius: 5,
              marginBottom: Platform.OS === 'ios' ? 3 : 10,
            }}
          >
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text
                style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}
              >
                Count: {totalGames}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text
                style={{ color: '#FF6B35', fontSize: 10, fontWeight: 'bold' }}
              >
                Bet: {totalBet.toLocaleString()}
              </Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text
                style={{ color: '#4CAF50', fontSize: 10, fontWeight: 'bold' }}
              >
                Win: {totalWinnings.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Table */}
          {gameHistory.length > 0 ? (
            <View style={{ flex: 1 }}>
              <TableHeader />
              <ScrollView
                style={{ flex: 1 }}
                showsVerticalScrollIndicator={false}
              >
                {gameHistory.map((item, index) => (
                  <TableRow key={item.id} item={item} index={index} />
                ))}
              </ScrollView>
            </View>
          ) : (
            <EmptyState />
          )}
        </View>
      )}
    </Animated.View>
  );
};

const styles = {
  headerText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold' as const,
    textAlign: 'center' as const,
  },
  cellText: {
    color: 'white',
    fontSize: 11,
    textAlign: 'center' as const,
  },
};

export default RecentWinsComponent;
