import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Text,
  BackHandler,
  View,
  StyleSheet,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Platform,
  TextInput,
  RefreshControl,
  Animated,
  Modal,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ThousandSeparator } from '../utilitis/utilities';
import {
  ColorFirst,
  ColorSecond,
  ColorTherd,
  MainFont,
  mainHeight,
  mainMargin,
} from '../data/data';
import * as Progress from 'react-native-progress';

import { UpdateBirthdayGiftType, UpdateGiftGoodWillType } from '../model/model';
import {
  getUpdateBirthdayGift,
  getUpdateGiftGoodWill,
  getWallet,
} from '../api/Api';
import QRMassageBox from '../Components/QRMassageBox';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

type GiftType = 'goodwill' | 'birthday';

interface ModalState {
  visible: boolean;
  type: 'success' | 'error' | 'info' | 'confirmation' | 'qr' | 'loader';
  title?: string;
  message?: string;
  qrValue?: string;
  qrAmount?: number;
}

interface Props {
  navigation: any;
  route: any;
}

const GiftScreen: React.FC<Props> = ({ navigation, route }) => {
  // State management
  const [availableBalance, setAvailableBalance] = useState<string>('0');
  const [giftAmount, setGiftAmount] = useState<string>('');
  const [selectedGiftType, setSelectedGiftType] = useState<GiftType>(() => {
    const screenType = route.params?.screenType || 1;
    return screenType === 1 ? 'goodwill' : 'birthday';
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [modal, setModal] = useState<ModalState>({
    visible: false,
    type: 'info',
  });
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true);

  // Animation values
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // Refs
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress,
    );

    // Start loading immediately
    loadWalletData();

    return () => backHandler.remove();
  }, []);

  // Separate useEffect for animations - only start after data is loaded
  useEffect(() => {
    if (!isInitialLoad) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [fadeAnim, isInitialLoad, slideAnim]);

  // Data loading
  const loadWalletData = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getWallet();

      if (result?.AvailableBalance !== undefined) {
        setAvailableBalance(result.AvailableBalance);
      } else {
        showModal('error', 'Error', 'Failed to load wallet data');
      }
    } catch (error) {
      console.error('Wallet load error:', error);
      showModal('error', 'Error', 'Failed to load wallet data');
    } finally {
      setIsLoading(false);
      setIsInitialLoad(false); // Mark initial load as complete
    }
  }, []);
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setGiftAmount('');

    try {
      await loadWalletData();
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }, [loadWalletData]);

  // Modal management
  const showModal = useCallback(
    (
      type: ModalState['type'],
      title?: string,
      message?: string,
      qrValue?: string,
      qrAmount?: number,
    ) => {
      setModal({
        visible: true,
        type,
        title,
        message,
        qrValue,
        qrAmount,
      });

      // Reset animation value and animate
      scaleAnim.setValue(0.8);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    },
    [scaleAnim],
  );

  const hideModal = useCallback(() => {
    Animated.timing(scaleAnim, {
      toValue: 0.8,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModal({ visible: false, type: 'info' });
    });
  }, [scaleAnim]);

  // Validation
  const validateAmount = useCallback((): {
    isValid: boolean;
    error?: string;
  } => {
    const amount = Number(giftAmount);
    const balance = Number(
      typeof availableBalance === 'string'
        ? availableBalance.replace(/,/g, '')
        : availableBalance,
    );

    if (!giftAmount || amount <= 0) {
      return {
        isValid: false,
        error: 'Please enter a valid amount greater than 0',
      };
    }

    if (amount > balance) {
      return {
        isValid: false,
        error: `Insufficient balance. Available: ${ThousandSeparator(
          availableBalance,
        )} LKR`,
      };
    }

    return { isValid: true };
  }, [giftAmount, availableBalance]);

  // Transaction handlers
  const handleRedeem = useCallback(async () => {
    const validation = validateAmount();
    if (!validation.isValid) {
      showModal('error', 'Validation Error', validation.error!);
      return;
    }

    if (selectedGiftType === 'goodwill') {
      await processGoodwillGift();
    } else {
      await processBirthdayGift();
    }
  }, [validateAmount, selectedGiftType, giftAmount]);

  const processGoodwillGift = useCallback(async () => {
    try {
      showModal('loader');

      const MID = await AsyncStorage.getItem('MID');
      const data: UpdateGiftGoodWillType = {
        MID: MID as string,
        GG_Amount: Number(giftAmount),
        IID: 1,
      };

      const result = await getUpdateGiftGoodWill(data);

      if (result?.success && result?.data?.[0]) {
        const { BatchCode, GG_Amount } = result.data[0];
        setGiftAmount('');

        // Wait a bit before switching modals to prevent quick flash
        setTimeout(() => {
          // Show success message first
          showModal(
            'success',
            'Success!',
            `Redeem Successful! Amount: ${ThousandSeparator(GG_Amount)} LKR`,
            BatchCode,
            GG_Amount,
          );
        }, 500);

        loadWalletData();
      } else {
        setTimeout(() => {
          setGiftAmount('');
          showModal(
            'error',
            'Transaction Failed',
            result?.message || 'Redeem failed. Please try again.',
          );
        }, 500);
      }
    } catch (error) {
      console.error('Goodwill gift error:', error);
      setTimeout(() => {
        setGiftAmount('');
        showModal(
          'error',
          'Transaction Failed',
          'Transaction failed. Please try again.',
        );
      }, 500);
    }
  }, [giftAmount, showModal, loadWalletData]);

  const processBirthdayGift = useCallback(async () => {
    try {
      showModal('loader');

      const MID = await AsyncStorage.getItem('MID');
      const data: UpdateBirthdayGiftType = {
        MID: MID as string,
        BG_Amount: Number(giftAmount),
      };

      const result = await getUpdateBirthdayGift(data);

      if (result?.success && result?.data?.[0]) {
        const { BatchCode, BG_Amount } = result.data[0];
        setGiftAmount('');

        // Wait a bit before switching modals to prevent quick flash
        setTimeout(() => {
          // Show success message first
          showModal(
            'success',
            'Success!',
            `Redeem Successful! Amount: ${ThousandSeparator(BG_Amount)} LKR`,
            BatchCode,
            BG_Amount,
          );
        }, 500);

        loadWalletData();
      } else {
        setTimeout(() => {
          setGiftAmount('');
          showModal(
            'error',
            'Transaction Failed',
            result?.message || 'Redeem failed. Please try again.',
          );
        }, 500);
      }
    } catch (error) {
      console.error('Birthday gift error:', error);
      setTimeout(() => {
        setGiftAmount('');
        showModal(
          'error',
          'Transaction Failed',
          'Transaction failed. Please try again.',
        );
      }, 500);
    }
  }, [giftAmount, showModal, loadWalletData]);

  // Event handlers
  const handleBackPress = useCallback((): boolean => {
    if (modal.visible) {
      if (modal.type === 'qr') {
        handleQRClose();
      } else {
        hideModal();
      }
      return true;
    }
    navigation.goBack();
    return true;
  }, [modal.visible, modal.type, navigation, hideModal, handleQRClose]);

  const handleGiftTypeChange = useCallback((type: GiftType) => {
    setSelectedGiftType(type);
    setGiftAmount('');
  }, []);

  const handleAmountChange = useCallback(
    (text: string) => {
      const numericText = text.replace(/[^0-9.]/g, '');

      const balance = Number(
        typeof availableBalance === 'string'
          ? availableBalance.replace(/,/g, '')
          : availableBalance,
      );

      const inputValue = Number(numericText);

      if (numericText === '' || inputValue <= balance) {
        setGiftAmount(numericText);
      }
    },
    [availableBalance],
  );

  const handleModalAction = useCallback(() => {
    if (modal.type === 'success' && modal.qrValue && modal.qrAmount) {
      // Show QR code using your component
      showModal('qr', 'QR Code', '', modal.qrValue, modal.qrAmount);
    } else {
      hideModal();
    }
  }, [modal.type, modal.qrValue, modal.qrAmount, showModal, hideModal]);

  const handleQRClose = useCallback(() => {
    hideModal();
    navigation.goBack();
  }, [hideModal, navigation]);

  // Render helpers
  const getScreenTitle = (): string => {
    return selectedGiftType === 'goodwill'
      ? 'Gift & Goodwill'
      : 'Birthday Gift';
  };

  const isButtonDisabled = !giftAmount || Number(giftAmount) <= 0 || isLoading;

  const renderInitialLoader = () => (
    <View style={styles.initialLoaderContainer}>
      <Progress.CircleSnail
        thickness={5}
        size={100}
        indeterminate={true}
        color={ColorFirst || '#fff'}
        duration={1000}
      />
      <Text style={styles.initialLoaderText}>Loading...</Text>
    </View>
  );

  // Main render - show initial loader if still loading initially
  if (isInitialLoad && isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar
          backgroundColor={ColorFirst}
          barStyle="light-content"
          translucent={false}
        />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Redeem Your Balance</Text>
          <Text style={styles.headerSubtitle}>
            Choose your gift type and amount
          </Text>
        </View>
        {renderInitialLoader()}
      </View>
    );
  }

  // Render components
  const renderToggleButtons = () => (
    <Animated.View
      style={[
        styles.toggleContainer,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => handleGiftTypeChange('goodwill')}
        disabled={isLoading}
        style={[
          styles.toggleButton,
          selectedGiftType === 'goodwill' && styles.activeToggleButton,
        ]}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.toggleButtonText,
            selectedGiftType === 'goodwill' && styles.activeToggleButtonText,
          ]}
        >
          Gift & Goodwill
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => handleGiftTypeChange('birthday')}
        disabled={isLoading}
        style={[
          styles.toggleButton,
          selectedGiftType === 'birthday' && styles.activeToggleButton,
        ]}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.toggleButtonText,
            selectedGiftType === 'birthday' && styles.activeToggleButtonText,
          ]}
        >
          Birthday Gift
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderBalanceCard = () => (
    <Animated.View
      style={[
        styles.balanceCard,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [80, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.balanceHeader}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        {/* <View style={styles.balanceIconContainer}>
          <Text style={styles.balanceIcon}></Text>
        </View> */}
      </View>

      <Text style={styles.balanceAmount}>
        LKRc {ThousandSeparator(availableBalance)}
      </Text>

      <View style={styles.balanceFooter}>
        <Text style={styles.balanceSubtext}>{getScreenTitle()}</Text>
      </View>
    </Animated.View>
  );

  const renderAmountInput = () => (
    <Animated.View
      style={[
        styles.inputSection,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [120, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.inputLabel}>Enter amount to redeem</Text>

      <View style={styles.inputWrapper}>
        <Text style={styles.currencyPrefix}>LKRc</Text>
        <TextInput
          keyboardType="number-pad"
          value={giftAmount}
          editable={!isLoading}
          onChangeText={handleAmountChange}
          placeholder="0.00"
          placeholderTextColor="#999"
          style={[
            styles.amountInput,
            { backgroundColor: isLoading ? '#f5f5f5' : 'transparent' },
          ]}
        />
      </View>

      <TouchableOpacity
        onPress={handleRedeem}
        disabled={isButtonDisabled}
        style={[styles.redeemButton, isButtonDisabled && styles.disabledButton]}
        activeOpacity={0.8}
      >
        <Text style={styles.redeemButtonText}>
          {isLoading ? 'Processing...' : 'REDEEM NOW'}
        </Text>
        {!isLoading && <Text style={styles.redeemButtonIcon}></Text>}
      </TouchableOpacity>
    </Animated.View>
  );

  const renderModal = () => (
    <>
      {/* Custom Loader Modal */}
      <Modal
        visible={modal.visible && modal.type === 'loader'}
        transparent={true}
        animationType="none"
        statusBarTranslucent={true}
      >
        <View
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
        >
          <Progress.CircleSnail
            thickness={5}
            size={150}
            indeterminate={true}
            color="white"
            duration={1000}
          />
        </View>
      </Modal>

      {/* Custom Message Modal */}
      <Modal
        visible={
          modal.visible && (modal.type === 'success' || modal.type === 'error')
        }
        transparent={true}
        animationType="none"
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalContainer,
              {
                transform: [{ scale: scaleAnim }],
                opacity: scaleAnim,
              },
            ]}
          >
            <View style={styles.messageContainer}>
              <View
                style={[
                  styles.messageIconContainer,
                  {
                    backgroundColor:
                      modal.type === 'success' ? ColorFirst : ColorFirst,
                  },
                ]}
              >
                <Text style={styles.messageIcon}>
                  {modal.type === 'success' ? '✓' : '✕'}
                </Text>
              </View>

              <Text style={styles.messageTitle}>{modal.title}</Text>
              <Text style={styles.messageText}>{modal.message}</Text>

              <TouchableOpacity
                onPress={handleModalAction}
                style={[
                  styles.messageButton,
                  {
                    backgroundColor:
                      modal.type === 'success' ? ColorFirst : ColorFirst,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Text style={styles.messageButtonText}>
                  {modal.type === 'success' && modal.qrValue
                    ? 'SHOW QR CODE'
                    : 'OK'}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Your QR Component */}
      {modal.type === 'qr' && modal.qrValue && modal.qrAmount && (
        <QRMassageBox
          visible={modal.visible && modal.type === 'qr'}
          QRValue={modal.qrValue}
          Amount={modal.qrAmount}
          onButtonCancel={handleQRClose}
        />
      )}
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor={ColorFirst}
        barStyle="light-content"
        translucent={false}
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Redeem Your Balance</Text>
        <Text style={styles.headerSubtitle}>
          Choose your gift type and amount
        </Text>
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[ColorFirst || '#007AFF']}
              tintColor={ColorFirst || '#007AFF'}
              title="Pull to refresh"
              titleColor={ColorFirst || '#007AFF'}
            />
          }
        >
          {/* Toggle Buttons */}
          {renderToggleButtons()}

          {/* Content */}
          <View style={styles.contentContainer}>
            {renderBalanceCard()}
            {renderAmountInput()}
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>

      {/* Modal */}
      {renderModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: ColorFirst || '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 25,
    paddingTop: Platform.OS === 'ios' ? 50 : 25,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    fontFamily: MainFont,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    fontFamily: MainFont,
    textAlign: 'center',
    marginTop: 5,
    opacity: 0.9,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  toggleContainer: {
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 10,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 6,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  activeToggleButton: {
    backgroundColor: ColorFirst || '#007AFF',
    shadowColor: ColorFirst || '#007AFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  toggleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
    fontFamily: MainFont,
  },
  activeToggleButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontFamily: MainFont,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  balanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 30,
    marginVertical: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  balanceLabel: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '600',
    fontFamily: MainFont,
  },
  balanceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceIcon: {
    fontSize: 20,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
    fontFamily: MainFont,
    color: ColorFirst || '#007AFF',
    letterSpacing: 1,
    textAlign: 'center',
    marginVertical: 10,
  },
  balanceFooter: {
    alignItems: 'center',
    marginTop: 10,
  },
  balanceSubtext: {
    fontSize: 16,
    color: '#888888',
    fontFamily: MainFont,
    fontWeight: '500',
  },
  inputSection: {
    marginVertical: 20,
  },
  inputLabel: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: MainFont,
    color: '#333333',
    marginBottom: 15,
  },
  inputWrapper: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  currencyPrefix: {
    fontSize: 20,
    fontWeight: '700',
    color: ColorFirst || '#007AFF',
    fontFamily: MainFont,
    marginRight: 10,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#333333',
    paddingVertical: 20,
    fontFamily: MainFont,
    textAlign: 'center',
  },
  redeemButton: {
    backgroundColor: ColorFirst || '#007AFF',
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: ColorFirst || '#007AFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
    flexDirection: 'row',
  },
  redeemButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    fontFamily: MainFont,
    letterSpacing: 1,
  },
  redeemButtonIcon: {
    fontSize: 20,
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#cccccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#ffffff',

    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  loaderContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loaderText: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    fontFamily: MainFont,
  },
  messageContainer: {
    alignItems: 'center',
  },
  messageIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  messageIcon: {
    fontSize: 30,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  messageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333333',
    fontFamily: MainFont,
    marginBottom: 10,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 16,
    color: '#666666',
    fontFamily: MainFont,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 25,
  },
  messageButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 150,
  },
  messageButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: MainFont,
  },
  initialLoaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 50,
  },
  initialLoaderText: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: ColorFirst || '#007AFF',
    fontFamily: MainFont,
  },
});

export default React.memo(GiftScreen);
