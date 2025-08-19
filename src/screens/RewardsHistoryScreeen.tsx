import React from 'react';
import { RewardsHistoryProps } from '../Components/Navigation';
import {
  Text,
  View,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { ColorFirst, MainFont } from '../data/data';

interface MonthlyData {
  id: string;
  month: string;
  status: string;
  rank: string;
  pointsEarned: number | null;
}

interface MyStates {
  monthlyData: MonthlyData[];
}

class RewardsHistoryScreen extends React.Component<
  RewardsHistoryProps,
  MyStates
> {
  constructor(props: RewardsHistoryProps) {
    super(props);
    this.state = {
      monthlyData: [
        { id: '1', month: 'August', status: '-', rank: '-', pointsEarned: 0 },
        { id: '2', month: 'July', status: '-', rank: '-', pointsEarned: 0 },
        { id: '3', month: 'June', status: '-', rank: '-', pointsEarned: null },
        { id: '4', month: 'May', status: '-', rank: '-', pointsEarned: 0 },
        { id: '5', month: 'April', status: '-', rank: '-', pointsEarned: 0 },
        { id: '6', month: 'March', status: '-', rank: '-', pointsEarned: 0 },
        {
          id: '7',
          month: 'February',
          status: '-',
          rank: '-',
          pointsEarned: null,
        },
        {
          id: '8',
          month: 'January',
          status: '-',
          rank: '-',
          pointsEarned: null,
        },
      ],
    };
  }

  renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.iconContainer}>
              <FontAwesome6
                name="trophy"
                iconStyle="solid"
                size={24}
                color={ColorFirst}
              />
              {/* <Text style={styles.icon}>🏆</Text> */}
            </View>
            <Text style={styles.title}>My Points Status</Text>
          </View>

          <View style={styles.statusInfo}>
            {/* <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>My Points Status </Text>
              <Text style={styles.statusSubLabel}>Aug 2025 to date</Text>
            </View> */}
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Monthly Points</Text>
              <Text style={styles.statusSubLabel}>as of 05 Aug 2025</Text>
              <Text style={styles.pointsValue}>7</Text>
            </View>
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Month</Text>
          <Text style={styles.tableHeaderText}>Status</Text>
          <Text style={styles.tableHeaderText}>Rank</Text>
          <Text style={styles.tableHeaderText}>Points{'\n'}Earned</Text>
        </View>
      </View>
    );
  };

  renderItem = ({ item }: { item: MonthlyData }) => {
    return (
      <View style={styles.tableRow}>
        <Text style={styles.monthText}>{item.month}</Text>
        <Text style={styles.statusText}>{item.status}</Text>
        <Text style={styles.rankText}>{item.rank}</Text>
        <Text style={styles.pointsText}>
          {item.pointsEarned !== null ? item.pointsEarned.toString() : '-'}
        </Text>
      </View>
    );
  };

  renderFooter = () => {
    return (
      <View style={styles.footer}>
        <Text style={styles.footerText}>Data as of 05 Aug 2025; 20:05:22</Text>
      </View>
    );
  };

  render() {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <FlatList
          data={this.state.monthlyData}
          renderItem={this.renderItem}
          keyExtractor={item => item.id}
          ListHeaderComponent={this.renderHeader}
          ListFooterComponent={this.renderFooter}
          style={styles.flatList}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  flatList: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusCard: {
    padding: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    fontFamily: MainFont,
  },
  statusInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusItem: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 14,
    //fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
    fontFamily: MainFont,
  },
  statusSubLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 8,
    fontFamily: MainFont,
  },
  pointsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    fontFamily: MainFont,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 14,
    //fontWeight: '600',
    color: '#666666',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  monthText: {
    flex: 1,
    fontSize: 15,
    color: '#666666',
    textAlign: 'left',
    fontFamily: MainFont,
  },
  statusText: {
    flex: 1,
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  rankText: {
    flex: 1,
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  pointsText: {
    flex: 1,
    fontSize: 15,
    color: '#333333',
    fontWeight: '500',
    textAlign: 'center',
    fontFamily: MainFont,
  },
  footer: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999999',
    fontStyle: 'italic',
    fontFamily: MainFont,
  },
});

export default React.memo(RewardsHistoryScreen);
