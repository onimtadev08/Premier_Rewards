/* eslint-disable react-native/no-inline-styles */
// MyBookingMessageBox.tsx
import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Keyboard,
  FlatList,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { MyBookingsTypes } from '../model/model';
import moment from 'moment';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { ColorFour } from '../data/data';

const { height, width } = Dimensions.get('window');

// Color Theme
const COLORS = {
  white: '#FFFFFF',
  black: '#000000',
  primary: '#8b7e64', // Warm brown
  background: 'white', // Light cream
  success: '#4CAF50',
  pending: '#FF9800',
  error: '#F44336',
  shadow: 'rgba(0, 0, 0, 0.1)',
  border: 'rgba(139, 126, 100, 0.2)',
};

interface MessageBoxProps {
  visible: boolean;
  onCancel?: () => void;
  data: MyBookingsTypes[];
}

const MyBookingMessageBox: React.FC<MessageBoxProps> = ({
  visible,
  onCancel,
  data,
}) => {
  useEffect(() => {
    if (visible) {
      Keyboard.dismiss();
    }
  }, [visible]);

  const getStatusConfig = (status: boolean) => ({
    text: status ? 'CONFIRMED' : 'PENDING',
    color: status ? COLORS.success : COLORS.pending,
    backgroundColor: status ? `${COLORS.success}15` : `${COLORS.pending}15`,
    icon: status ? 'check-circle' : 'clock',
  });

  const renderItem = ({
    item,
    index,
  }: {
    item: MyBookingsTypes;
    index: number;
  }) => {
    const statusConfig = getStatusConfig(item.Pkg_Status);
    const isEven = index % 2 === 0;

    return (
      <View
        style={[
          styles.bookingCard,
          { backgroundColor: isEven ? COLORS.white : COLORS.background },
        ]}
      >
        {/* Booking Header */}
        <View style={styles.bookingHeader}>
          <View style={styles.bookingNumber}>
            <Text style={styles.bookingNumberText}>
              #{String(index + 1).padStart(3, '0')}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusConfig.backgroundColor },
            ]}
          >
            <FontAwesome6
              name={statusConfig.icon}
              size={12}
              iconStyle="solid"
              color={statusConfig.color}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.text}
            </Text>
          </View>
        </View>

        {/* Date Information */}
        <View style={styles.dateContainer}>
          <View style={styles.dateSection}>
            <FontAwesome6
              name="calendar-plus"
              size={16}
              color={COLORS.primary}
            />
            <View style={styles.dateInfo}>
              <Text style={styles.dateLabel}>Check-in</Text>
              <Text style={styles.dateValue}>
                {moment(item.Pkg_Start).format('MMM DD, YYYY')}
              </Text>
              <Text style={styles.dayOfWeek}>
                {moment(item.Pkg_Start).format('dddd')}
              </Text>
            </View>
          </View>

          <View style={styles.dateSeparator}>
            <FontAwesome6
              name="arrow-right"
              iconStyle="solid"
              size={14}
              color={COLORS.primary}
            />
            <Text style={styles.durationText}>
              {moment(item.Pkg_End).diff(moment(item.Pkg_Start), 'days')} nights
            </Text>
          </View>

          <View style={styles.dateSection}>
            <FontAwesome6
              name="calendar-minus"
              size={16}
              color={COLORS.primary}
            />
            <View style={styles.dateInfo}>
              <Text style={styles.dateLabel}>Check-out</Text>
              <Text style={styles.dateValue}>
                {moment(item.Pkg_End).format('MMM DD, YYYY')}
              </Text>
              <Text style={styles.dayOfWeek}>
                {moment(item.Pkg_End).format('dddd')}
              </Text>
            </View>
          </View>
        </View>

        {/* Additional Info */}
        <View style={styles.additionalInfo}>
          <Text style={styles.relativeDateText}>
            {moment(item.Pkg_Start).fromNow()}
          </Text>
        </View>
      </View>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerTop}>
        <TouchableOpacity style={styles.closeButton} onPress={onCancel}>
          <FontAwesome6
            name="xmark"
            size={24}
            iconStyle="solid"
            color={COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.titleSection}>
        <FontAwesome6 name="calendar-check" size={28} color={COLORS.primary} />
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>
          {data.length} booking{data.length !== 1 ? 's' : ''} found
        </Text>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <FontAwesome6 name="calendar-xmark" size={48} color={COLORS.border} />
      <Text style={styles.emptyTitle}>No Bookings Found</Text>
      <Text style={styles.emptySubtitle}>
        You don't have any bookings yet. Start planning your next getaway!
      </Text>
    </View>
  );

  if (!visible) return null;

  return (
    <>
      <Modal transparent visible={visible} animationType="slide">
        <SafeAreaView style={styles.container}>
          <View style={styles.modalContent}>
            <FlatList
              ListHeaderComponent={renderHeader}
              data={data}
              renderItem={renderItem}
              keyExtractor={(item, index) => `booking-${index}`}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.listContainer,
                data.length === 0 && styles.emptyListContainer,
              ]}
              ListEmptyComponent={renderEmptyState}
              ItemSeparatorComponent={() => (
                <View style={styles.itemSeparator} />
              )}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,

    backgroundColor: ColorFour,
  },
  modalContent: {
    flex: 1,
    height: '80%',
    paddingHorizontal: 16,
  },
  headerContainer: {
    paddingBottom: 24,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    margin: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',

    paddingBottom: 16,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 12,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  bookingCard: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  bookingNumber: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  bookingNumberText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dateInfo: {
    marginLeft: 8,
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: '600',
    marginBottom: 2,
  },
  dayOfWeek: {
    fontSize: 12,
    color: COLORS.primary,
    opacity: 0.8,
  },
  dateSeparator: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  durationText: {
    fontSize: 10,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: '500',
  },
  additionalInfo: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    alignItems: 'center',
  },
  relativeDateText: {
    fontSize: 12,
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  itemSeparator: {
    height: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.primary,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default MyBookingMessageBox;
