/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import React, { useRef } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  StyleSheet,
  TouchableHighlight,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { Loginstyles } from '../Styles/Styles';
import { ColorFirst } from '../data/data';
import { ThousandSeparator } from '../utilitis/utilities';

const screenHeight = Dimensions.get('window').height;
const screenWidth = Dimensions.get('window').width;

interface myProps {
  balance: string;
  open: boolean;
  onClose: () => void;
  onClick: (type: number) => void;
}

const WalletRedeem: React.FC<myProps> = ({
  open,
  onClose,
  onClick,
  balance,
}) => {
  const refRBSheet = useRef<any>(null);

  React.useEffect(() => {
    if (open) {
      console.log('Opening RBSheet');
      refRBSheet.current?.open();
    } else {
      refRBSheet.current?.close();
    }
  }, [open]);

  const redeemOptions = [
    {
      id: 1,
      title: 'Chip Buying',
      subtitle: 'Purchase gaming chips',
      icon: '🎯', // Replace with actual icon component
      color: ColorFirst,
    },
    {
      id: 2,
      title: 'Online Transaction',
      subtitle: 'Pay for online services',
      icon: '💳', // Replace with actual icon component
      color: ColorFirst,
    },
    {
      id: 3,
      title: 'LKRc Withdrawal',
      subtitle: 'Withdraw to your account',
      icon: '💰', // Replace with actual icon component
      color: ColorFirst,
    },
  ];

  return (
    <RBSheet
      ref={refRBSheet}
      dragOnContent={true}
      useNativeDriver={false}
      height={screenHeight * 0.9}
      openDuration={300}
      closeDuration={250}
      customStyles={{
        container: {
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          backgroundColor: '#FAFAFA',
        },
        wrapper: {
          backgroundColor: 'transparent',
        },
        draggableIcon: {
          backgroundColor: '#C4C4C4',
          width: 50,
          height: 5,
        },
      }}
      customModalProps={{
        animated: true,
        animationType: 'slide',
        statusBarTranslucent: true,
      }}
      customAvoidingViewProps={{
        enabled: true,
      }}
      onClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Redeem Options</Text>
            <Text style={styles.headerSubtitle}>
              Choose how you'd like to use your balance
            </Text>
          </View>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
          </View>
          <View style={styles.balanceAmountContainer}>
            <Text style={styles.balanceAmount}>
              {ThousandSeparator(balance || '0')}
            </Text>
            <Text style={styles.currency}>LKRc</Text>
          </View>
          <View style={styles.balanceIndicator} />
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.optionsTitle}>Select Redeem Type</Text>
          {redeemOptions.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => onClick(option.id)}
              style={[
                styles.optionCard,
                {
                  marginBottom: index === redeemOptions.length - 1 ? 0 : 16,
                },
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.optionContent}>
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: option.color + '15' },
                  ]}
                >
                  <Text style={styles.iconText}>{option.icon}</Text>
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
                <View
                  style={[
                    styles.actionIndicator,
                    { backgroundColor: option.color },
                  ]}
                >
                  <Text style={styles.arrow}>→</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 80,
          }}
        >
          <TouchableHighlight
            style={Loginstyles.closeButton}
            onPress={() => {
              refRBSheet.current?.close();
            }}
          >
            <Text style={Loginstyles.closeButtonText}>✕</Text>
          </TouchableHighlight>
        </View>
      </View>
    </RBSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  balanceHeader: {
    marginBottom: 8,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  balanceAmountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1A1A1A',
    marginRight: 8,
  },
  currency: {
    fontSize: 18,
    fontWeight: '600',
    color: ColorFirst,
  },
  balanceIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: ColorFirst,
    opacity: 0.8,
  },
  optionsContainer: {
    flex: 1,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 20,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },
  actionIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default React.memo(WalletRedeem);
