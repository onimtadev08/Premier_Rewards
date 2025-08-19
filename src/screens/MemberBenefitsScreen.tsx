/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { style } from '../Styles/Styles';
import { MemberBenefitsProps } from '../Components/Navigation';
import FastImage from 'react-native-fast-image';
import { MainFont } from '../data/data';

interface Benefit {
  Name: string;
  CLASSIC: boolean;
  SILVER: boolean;
  GOLD: boolean;
  PLATINUM: boolean;
  DIAMOND: boolean;
  INFINITY: boolean;
}

interface myStates {
  CardImg: string;
  CardName?: string;
  Benefits: Benefit[];
}

class MemberBenefitsScreen extends React.Component<
  MemberBenefitsProps,
  myStates
> {
  constructor(props: MemberBenefitsProps) {
    super(props);
    this.state = {
      CardImg: this.props.route.params?.CardImg,
      CardName: this.props.route.params?.CardName,
      Benefits: [
        {
          Name: 'Free - Airport Pickup and Drop',
          CLASSIC: true,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'No Commission Change on Credit Card Withdrawal',
          CLASSIC: true,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Free WIFI and Internet facility',
          CLASSIC: true,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Entry Into Every Super Millionaire Draw on Saturdays',
          CLASSIC: true,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Complimentary Drinks And Refreshments At the Gaming Tables',
          CLASSIC: true,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Complimentary Transportation From 5 star Hotels In Colombo',
          CLASSIC: false,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Birthday offer',
          CLASSIC: false,
          SILVER: true,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Bonus Entries For Select Promotions',
          CLASSIC: false,
          SILVER: false,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: "Complimentary Buffet Lunch / Dinner at Bally's Restaurant",
          CLASSIC: false,
          SILVER: false,
          GOLD: true,
          PLATINUM: true,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'VIP Transport Service',
          CLASSIC: false,
          SILVER: false,
          GOLD: false,
          PLATINUM: false,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Best Table Avaliable Top of the World',
          CLASSIC: false,
          SILVER: false,
          GOLD: false,
          PLATINUM: false,
          DIAMOND: true,
          INFINITY: true,
        },
        {
          Name: 'Access to VIP Services',
          CLASSIC: false,
          SILVER: false,
          GOLD: false,
          PLATINUM: false,
          DIAMOND: false,
          INFINITY: true,
        },
        {
          Name: 'Full day Transport By VVIP Luxury Limousine',
          CLASSIC: false,
          SILVER: false,
          GOLD: false,
          PLATINUM: false,
          DIAMOND: false,
          INFINITY: true,
        },
        {
          Name: 'Round Trip Limo Service to Airport',
          CLASSIC: false,
          SILVER: false,
          GOLD: false,
          PLATINUM: false,
          DIAMOND: false,
          INFINITY: true,
        },
      ],
    };
  }
  render() {
    // Get the card name in lowercase for case-insensitive comparison
    const cardName = (this.state.CardName || '').toUpperCase();

    // Filter benefits where the card's property is true
    const filteredBenefits = this.state.Benefits.filter(
      benefit => benefit[cardName as keyof Benefit],
    );

    return (
      <View
        style={{
          justifyContent: 'center',
          backgroundColor: 'white',
          flexDirection: 'column',
          flex: 1,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <FastImage
            source={{ uri: this.state.CardImg }}
            style={{
              width: 300,
              height: 240,
              shadowColor: '#000',
              shadowOffset: {
                width: 0,
                height: 6,
              },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              borderRadius: 20,
            }}
            resizeMode="contain"
          />
        </View>
        <View style={{ flex: 1, paddingStart: 20 }}>
          <Text
            style={{
              fontSize: 24,
              fontWeight: 'bold',
              textAlign: 'left',
              fontFamily: MainFont,
            }}
          >
            {this.state.CardName} Benefits
          </Text>
          {/* Render benefits as a point-wise list */}
          <ScrollView
            showsVerticalScrollIndicator={true}
            style={{ marginTop: 16 }}
          >
            {filteredBenefits.length === 0 ? (
              <Text
                style={{ fontSize: 16, color: 'red', fontFamily: MainFont }}
              >
                No benefits found for this card.
              </Text>
            ) : (
              filteredBenefits.map((benefit, idx) => (
                <View
                  key={idx}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontSize: 18, fontFamily: MainFont }}>
                    {'\u2022' + ' '}
                  </Text>
                  <Text style={{ fontSize: 18, flex: 1, fontFamily: MainFont }}>
                    {benefit.Name}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    );
  }
}
export default React.memo(MemberBenefitsScreen);
