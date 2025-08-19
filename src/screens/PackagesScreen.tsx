/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Animated,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { style } from '../Styles/Styles';
import { ColorFirst, MainFont } from '../data/data';
import { INRPackage, TeenPattiPackage, USDPackage } from '../api/Api';

interface myProps {
  navigation: any;
  router: any;
}

interface myStates {
  Packages: Package[];
  selectedCurrency: 'INR' | 'USD' | 'LKR';
  fadeAnim: Animated.Value;
  loading: boolean;
  error: string | null;
}

interface Package {
  BuyIn: string;
  Benefits: string[];
  Note: string;
}

class PackagesScreen extends React.Component<myProps, myStates> {
  constructor(props: myProps) {
    super(props);
    this.state = {
      selectedCurrency: 'USD', // Default to USD so INR shows packages when clicked
      fadeAnim: new Animated.Value(0),
      Packages: [],
      loading: false,
      error: null,
    };
  }

  // API mapping for each currency
  getApiForCurrency = (currency: 'INR' | 'USD' | 'LKR') => {
    switch (currency) {
      case 'INR':
        return INRPackage;
      case 'USD':
        return USDPackage;
      case 'LKR':
        return TeenPattiPackage;
      default:
        return INRPackage;
    }
  };

  // Get currency image based on selected currency
  getCurrencyImage = (currency: 'INR' | 'USD' | 'LKR') => {
    switch (currency) {
      case 'INR':
        return require('../images/INR.jpeg');
      case 'USD':
        return require('../images/LKR.jpeg'); // As per your requirement
      case 'LKR':
        return require('../images/LKR.jpeg');
      default:
        return require('../images/INR.jpeg');
    }
  };

  // Fetch packages data from API
  fetchPackagesData = async (currency: 'INR' | 'USD' | 'LKR') => {
    this.setState({ loading: true, error: null });

    try {
      const apiFunction = this.getApiForCurrency(currency);
      const response = await apiFunction();

      // Assuming the API returns an array of packages or an object with packages array
      // Adjust this based on your actual API response structure
      let packagesData: Package[] = [];

      if (Array.isArray(response)) {
        packagesData = response;
      } else if (
        response &&
        response.packages &&
        Array.isArray(response.packages)
      ) {
        packagesData = response.packages;
      } else if (response && response.data && Array.isArray(response.data)) {
        packagesData = response.data;
      } else {
        // Handle other response structures as needed
        console.log('Unexpected API response structure:', response);
        packagesData = [];
      }

      this.setState(
        {
          Packages: packagesData,
          loading: false,
        },
        () => {
          // Animate the list appearance after data is loaded
          Animated.timing(this.state.fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }).start();
        },
      );
    } catch (error) {
      console.error(`Error fetching ${currency} packages:`, error);
      this.setState({
        loading: false,
        error: `Failed to load ${currency} packages. Please try again.`,
        Packages: [],
      });

      Alert.alert(
        'Error',
        `Failed to load ${currency} packages. Please check your connection and try again.`,
        [{ text: 'OK' }],
      );
    }
  };

  handleCurrencyPress = (currency: 'INR' | 'USD' | 'LKR') => {
    // If same currency is selected, don't refetch
    if (
      this.state.selectedCurrency === currency &&
      this.state.Packages.length > 0
    ) {
      return;
    }

    this.setState({ selectedCurrency: currency }, () => {
      // First fade out current content
      Animated.timing(this.state.fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        // Then fetch new data
        this.fetchPackagesData(currency);
      });
    });
  };

  renderPackageCard = ({ item, index }: { item: Package; index: number }) => (
    <View style={styles.packageCard}>
      {/* Currency Image at the top */}
      <View style={styles.imageContainer}>
        <Image
          source={this.getCurrencyImage(this.state.selectedCurrency)}
          style={styles.currencyImage}
          resizeMode="cover"
        />
      </View>

      <View style={styles.packageHeader}>
        <Text style={styles.buyInText}>{item.BuyIn}</Text>
        <View style={styles.premiumBadge}>
          <Text style={styles.premiumText}>
            {index < 3 ? 'Standard' : index < 6 ? 'Premium' : 'VIP'}
          </Text>
        </View>
      </View>

      <View style={styles.benefitsContainer}>
        <Text style={styles.benefitsTitle}>Benefits Include:</Text>
        {item.Benefits && item.Benefits.length > 0 ? (
          item.Benefits.map((benefit, benefitIndex) => (
            <View key={benefitIndex} style={styles.benefitRow}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.benefitText}>No benefits available</Text>
        )}
      </View>

      <View style={styles.noteContainer}>
        <Text style={styles.noteText}>
          * {item.Note || 'Conditions Applied'}
        </Text>
      </View>
    </View>
  );

  renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={ColorFirst || '#007bff'} />
      <Text style={styles.loadingText}>Loading packages...</Text>
    </View>
  );

  renderErrorState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateTitle}>Error Loading Packages</Text>
      <Text style={styles.emptyStateText}>
        {this.state.error || 'Something went wrong. Please try again.'}
      </Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => this.fetchPackagesData(this.state.selectedCurrency)}
      >
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateTitle}>Select a Currency</Text>
      <Text style={styles.emptyStateText}>
        Choose a currency to view available packages and their benefits
      </Text>
    </View>
  );

  render() {
    const { selectedCurrency, Packages, fadeAnim, loading, error } = this.state;

    return (
      <View style={styles.container}>
        {/* Header */}
        <Text style={styles.headerTitle}>Travel Packages</Text>

        {/* Currency Toggle */}
        <View style={styles.toggleContainer}>
          {(['INR', 'USD', 'LKR'] as const).map(currency => (
            <TouchableOpacity
              key={currency}
              onPress={() => this.handleCurrencyPress(currency)}
              style={[
                styles.currencyButton,
                selectedCurrency === currency && styles.selectedButton,
              ]}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Text
                style={[
                  styles.currencyButtonText,
                  selectedCurrency === currency && styles.selectedButtonText,
                ]}
              >
                {currency}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Package Content */}
        <View style={styles.contentContainer}>
          {loading ? (
            this.renderLoadingState()
          ) : error ? (
            this.renderErrorState()
          ) : Packages.length > 0 ? (
            <Animated.View
              style={[styles.listContainer, { opacity: fadeAnim }]}
            >
              <FlatList
                data={Packages}
                renderItem={this.renderPackageCard}
                keyExtractor={(item, index) =>
                  `package-${selectedCurrency}-${index}`
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
              />
            </Animated.View>
          ) : (
            this.renderEmptyState()
          )}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: MainFont,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#e9ecef',
    borderRadius: 25,
    padding: 4,
    marginBottom: 20,
  },
  currencyButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedButton: {
    backgroundColor: ColorFirst || '#007bff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  currencyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c757d',
    fontFamily: MainFont,
  },
  selectedButtonText: {
    color: '#ffffff',
    fontFamily: MainFont,
  },
  contentContainer: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  separator: {
    height: 15,
  },
  packageCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 0, // Changed to 0 to accommodate image
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden', // To ensure image respects border radius
  },
  imageContainer: {
    width: '100%',
    height: 120, // Adjust height as needed
    marginBottom: 16,
  },
  currencyImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20, // Add horizontal padding since card padding is now 0
  },
  buyInText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    fontFamily: MainFont,
  },
  premiumBadge: {
    backgroundColor: ColorFirst || '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  premiumText: {
    color: '#ffffff',
    fontSize: 12,
    //fontWeight: '600',
    fontFamily: MainFont,
  },
  benefitsContainer: {
    marginBottom: 16,
    paddingHorizontal: 20, // Add horizontal padding
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: 12,
    fontFamily: MainFont,
  },
  benefitRow: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingRight: 10,
  },
  bulletPoint: {
    color: ColorFirst || '#007bff',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 12,
    marginTop: 2,
    fontFamily: MainFont,
  },
  benefitText: {
    flex: 1,
    fontSize: 16,
    color: '#6c757d',
    lineHeight: 20,
    fontFamily: MainFont,
  },
  noteContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingTop: 12,
    paddingHorizontal: 20, // Add horizontal padding
    paddingBottom: 20, // Add bottom padding
  },
  noteText: {
    fontSize: 14,
    color: '#868e96',
    fontStyle: 'italic',
    fontFamily: MainFont,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6c757d',
    marginTop: 16,
    fontFamily: MainFont,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: 12,
    fontFamily: MainFont,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: MainFont,
  },
  retryButton: {
    backgroundColor: ColorFirst || '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: MainFont,
  },
});

export default React.memo(PackagesScreen);
