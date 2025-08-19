/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import {
  BackHandler,
  TouchableOpacity,
  View,
  StyleSheet,
  Platform,
} from 'react-native';
import { styles } from '../styles/styles';
import FastImage from 'react-native-fast-image';
import RecesntWiningsComponent from '../components/RecesntWiningsComponent';
import LuckyBoxComponent from '../components/LuckyBoxComponent';
import { Box, TotalWining } from '../../gameModel/gameModel';
import WiningComponent from '../components/WiningComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LuckyPicGameWinnings } from '../../../../model/model';
import { postLuckypicWinnings } from '../../../../api/GameApi';
import { LuckyBoxGameProps } from '../../../../Components/Navigation';

// Memoize components to avoid unnecessary re-renders
const MemoRecesntWiningsComponent = React.memo(RecesntWiningsComponent);
const MemoWiningComponent = React.memo(WiningComponent);

const MemoLuckyBoxComponent = React.memo(
  ({
    index,
    type,
    isDisabled,
    isOpenAll,
    reset,
    winnings,
    winningAmount,
    onPress,
  }: {
    index: number;
    type: string;
    isDisabled: boolean;
    isOpenAll: boolean;
    reset: boolean;
    winnings: boolean;
    winningAmount: number;
    onPress: (Win: number, isWin: boolean) => void;
  }) => (
    <LuckyBoxComponent
      key={index}
      onPress={onPress}
      type={type}
      isDisabled={isDisabled}
      winnings={winnings}
      winningAmount={winningAmount}
      isOpenAll={isOpenAll}
      reset={reset}
    />
  ),
  (prevProps, nextProps) =>
    prevProps.index === nextProps.index &&
    prevProps.type === nextProps.type &&
    prevProps.isDisabled === nextProps.isDisabled &&
    prevProps.isOpenAll === nextProps.isOpenAll &&
    prevProps.reset === nextProps.reset &&
    prevProps.winnings === nextProps.winnings &&
    prevProps.winningAmount === nextProps.winningAmount,
);

// Updated interface with totalAccumulatedWinnings
interface myStates {
  progress: number;
  indeterminate: boolean;
  winnerIndex: number;
  isImageMode: boolean;
  isEndlessSpinningOn: boolean;
  isShowWin: boolean;
  Wininnings: number;
  isWin: boolean;
  isDisabled: boolean;
  BoxData: Box[];
  TotalWinings: TotalWining[];
  isAllOpen: boolean;
  totalAccumulatedWinnings: number; // NEW: Track total winnings across rounds
  firstPick: number;
  secondPick: number;
  thirdPick: number;
}

// Precompute grid indices for performance
const boxTypes: ('1' | '2')[][] = [
  ['1', '2', '1'],
  ['2', '1', '2'],
  ['1', '2', '1'],
  ['2', '1', '2'],
];
const boxGridIndices = boxTypes.map((row, rowIdx) =>
  row.map((type, colIdx) => ({
    index: rowIdx * 3 + colIdx,
    type,
  })),
);

class LuckyBoxGameScreen extends React.PureComponent<
  LuckyBoxGameProps,
  myStates
> {
  navigation: any;
  backHandler: any;
  timeouts: NodeJS.Timeout[] = [];
  myArray: Box[] = [
    { Win: 100, isWin: true },
    { Win: 200, isWin: true },
    { Win: 0, isWin: false },
    { Win: 400, isWin: true },
    { Win: 0, isWin: false },
    { Win: 600, isWin: true },
    { Win: 0, isWin: false },
    { Win: 800, isWin: true },
    { Win: 0, isWin: false },
    { Win: 1000, isWin: true },
    { Win: 1100, isWin: true },
    { Win: 0, isWin: false },
  ];

  constructor(props: any) {
    super(props);
    this.state = {
      progress: 0,
      indeterminate: true,
      winnerIndex: 0,
      isImageMode: true,
      isEndlessSpinningOn: false,
      isShowWin: false,
      Wininnings: 0,
      isWin: false,
      isDisabled: false,
      BoxData: this.shuffle([...this.myArray]),
      TotalWinings: [],
      isAllOpen: false,
      totalAccumulatedWinnings: 0, // NEW: Initialize total winnings
      firstPick: 0,
      secondPick: 0,
      thirdPick: 0,
    };
    this.navigation = props.navigation;
  }

  async componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackPress,
    );

    // NEW: Load accumulated winnings when component mounts
    await this.loadAccumulatedWinnings();
  }

  componentWillUnmount() {
    if (this.backHandler) {
      this.backHandler.remove();
    }
    this.timeouts.forEach(clearTimeout);
  }

  handleBackPress = () => true;

  // NEW: Load accumulated winnings from AsyncStorage
  loadAccumulatedWinnings = async () => {
    try {
      const storedWinnings = await AsyncStorage.getItem('totalGameWinnings');
      if (storedWinnings !== null) {
        this.setState({
          totalAccumulatedWinnings: parseInt(storedWinnings, 10),
        });
      }
    } catch (error) {}
  };

  // NEW: Save accumulated winnings to AsyncStorage

  saveAccumulatedWinnings = async (
    amount: number,
    currentRoundSum: number,
    firstPick: number,
    secondPick: number,
    thirdPick: number,
  ) => {
    try {
      const MID = await AsyncStorage.getItem('MID');

      if (!MID) {
        console.error('MID not found in AsyncStorage');
        return;
      }

      // Ensure we have valid pick values (not 0 unless actually 0 was won)
      const data: LuckyPicGameWinnings = {
        strMID: MID,
        f_pick: firstPick.toString(),
        s_pick: secondPick.toString(),
        t_pick: thirdPick.toString(),
        Total: currentRoundSum.toString(),
      };

      const result = await postLuckypicWinnings(data);

      if (result.success) {
        // Only save to local storage if API call succeeds
        await AsyncStorage.setItem('totalGameWinnings', amount.toString());
      } else {
        console.error('API call failed:', result.error);
        // Still save locally even if API fails
        await AsyncStorage.setItem('totalGameWinnings', amount.toString());

        // Show user-friendly error message
        // You can add Alert.alert here if needed
      }
    } catch (error) {
      console.error('Error in saveAccumulatedWinnings:', error);

      // Fallback: still save locally
      try {
        await AsyncStorage.setItem('totalGameWinnings', amount.toString());
      } catch (storageError) {
        console.error(
          'Critical error: could not save to local storage:',
          storageError,
        );
      }
    }
  };

  shuffle = (array: Box[]) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  // UPDATED: Modified to accumulate winnings across rounds
  handleDisableBoxPress = (Win: number, isWin: boolean): void => {
    this.setState({ isDisabled: true }, () => {
      const timeout1 = setTimeout(() => {
        this.setState(prevState => {
          const data = [
            ...prevState.TotalWinings,
            { id: prevState.TotalWinings.length, Amount: Win },
          ];

          // Track individual picks based on data length
          let newFirstPick = prevState.firstPick;
          let newSecondPick = prevState.secondPick;
          let newThirdPick = prevState.thirdPick;

          if (data.length === 1) {
            newFirstPick = Win;
          } else if (data.length === 2) {
            newSecondPick = Win;
          } else if (data.length === 3) {
            newThirdPick = Win;
          }

          if (data.length > 2) {
            // Require 3 cards to win
            const currentRoundSum = data.reduce(
              (acc, cur) => acc + cur.Amount,
              0,
            );
            const newTotalWinnings =
              prevState.totalAccumulatedWinnings + currentRoundSum;

            // Call API with the correct pick values
            setTimeout(() => {
              this.saveAccumulatedWinnings(
                newTotalWinnings,
                currentRoundSum,
                newFirstPick, // These will now have the correct values
                newSecondPick,
                newThirdPick,
              );
            }, 100); // Small delay to ensure state is updated

            const timeout2 = setTimeout(() => {
              this.setState({ isWin: true });
            }, 8000);
            this.timeouts.push(timeout2);

            return {
              isAllOpen: true,
              TotalWinings: data,
              Wininnings: currentRoundSum,
              totalAccumulatedWinnings: newTotalWinnings,
              isDisabled: false,
              firstPick: newFirstPick,
              secondPick: newSecondPick,
              thirdPick: newThirdPick,
            };
          } else {
            return {
              TotalWinings: data,
              isDisabled: false,
              Wininnings: Win,
              isAllOpen: false,
              firstPick: newFirstPick,
              secondPick: newSecondPick,
              thirdPick: newThirdPick,
            };
          }
        });
      }, 5000);
      this.timeouts.push(timeout1);
    });
  };
  handleClosePress = async () => {
    const MID = await AsyncStorage.getItem('MID');
    if (MID) {
      this.navigation.goBack();
      await AsyncStorage.removeItem('totalGameWinnings');
    }
  };

  renderLuckyBox = (index: number, type: string) => (
    <MemoLuckyBoxComponent
      key={index}
      index={index}
      type={type}
      isDisabled={this.state.isDisabled}
      isOpenAll={this.state.isAllOpen}
      reset={!this.state.isAllOpen}
      winnings={this.state.BoxData[index].isWin}
      winningAmount={this.state.BoxData[index].Win}
      onPress={this.handleDisableBoxPress}
    />
  );

  // UPDATED: Modified to keep accumulated winnings across rounds
  handleRetry = () => {
    this.setState({
      isWin: false,
      isDisabled: false,
      TotalWinings: [],
      isAllOpen: false,
      Wininnings: 0,
      BoxData: this.shuffle([...this.myArray]),
      // NEW: Reset pick values for new round
      firstPick: 0,
      secondPick: 0,
      thirdPick: 0,
      // totalAccumulatedWinnings is NOT reset - it persists
    });
  };
  // NEW: Optional method to reset all winnings (for testing or player request)
  resetAllWinnings = async () => {
    try {
      await AsyncStorage.removeItem('totalGameWinnings');
      this.setState({
        totalAccumulatedWinnings: 0,
        Wininnings: 0,
      });
    } catch (error) {}
  };

  render() {
    const {
      TotalWinings,
      isWin,
      Wininnings,
      isDisabled,
      isAllOpen,
      BoxData,
      totalAccumulatedWinnings,
    } = this.state;
    return (
      <View style={[styles.container, localStyles.flexStart]}>
        <FastImage
          style={localStyles.bgImage}
          source={require('../assets/in-game_bg.png')}
        />
        <FastImage
          style={localStyles.bgImage}
          source={require('../assets/gif/pa_board3.gif')}
        />
        <View style={localStyles.topSection}>
          <FastImage
            style={localStyles.logo}
            source={require('../assets/gif/lucky-pick-logo.gif')}
            resizeMode={FastImage.resizeMode.cover}
          />
          <View style={localStyles.closeBtnContainer}>
            <TouchableOpacity
              onPress={this.handleClosePress}
              style={localStyles.closeBtn}
            >
              <FastImage
                style={localStyles.closeBtnImg}
                source={require('../assets/close_button.png')}
                resizeMode={FastImage.resizeMode.contain}
              />
            </TouchableOpacity>
          </View>
          <View style={localStyles.recentWinContainer}>
            <MemoRecesntWiningsComponent
              winings={TotalWinings}
              totalWinnings={totalAccumulatedWinnings}
            />
          </View>
        </View>
        <View style={localStyles.bottomSection}>
          <View style={localStyles.boxGrid}>
            {boxGridIndices.map((row, rowIdx) => (
              <View key={rowIdx} style={localStyles.boxRow}>
                {row.map(({ index, type }) => this.renderLuckyBox(index, type))}
              </View>
            ))}
          </View>
        </View>
        {isWin && (
          <View style={localStyles.winOverlay}>
            <MemoWiningComponent
              winningAmount={Wininnings}
              totalWinnings={totalAccumulatedWinnings} // NEW: Pass total winnings
              onRetry={this.handleRetry}
            />
          </View>
        )}
      </View>
    );
  }
}

const localStyles = StyleSheet.create({
  flexStart: { justifyContent: 'center' },
  bgImage: { position: 'absolute', width: '100%', height: '100%' },
  topSection: {
    width: '100%',
    height: '30%',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 145 : 115,
  },
  logo: {
    marginTop: 10,
    width: '40%',
    height: '100%',
    position: 'absolute',
  },
  closeBtnContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    alignItems: 'flex-end',
  },
  closeBtn: {
    marginTop: 30,
    width: '20%',
    height: '20%',
    position: 'absolute',
  },
  closeBtnImg: {
    width: '100%',
    height: '100%',
  },
  recentWinContainer: {
    width: '75%',
    height: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  bottomSection: {
    width: '100%',
    height: '70%',
    alignItems: 'center',
    paddingTop: 50,
  },
  boxGrid: {
    width: '80%',
    height: '80%',
  },
  boxRow: {
    flex: 1,
    flexDirection: 'row',
  },
  winOverlay: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default React.memo(LuckyBoxGameScreen);
