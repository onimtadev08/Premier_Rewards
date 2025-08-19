/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/self-closing-comp */
import { Text, TouchableHighlight, View } from 'react-native';
import MyOffer from '../images/svg/Myoffers.svg';
import Taxi from '../images/svg/Taxi.svg';
import Luckygame from '../images/svg/Luckygame.svg';
import OnlineSvg from '../images/svg/OnlineSvg.svg';
import More from '../images/svg/More.svg';

import React from 'react';
import { MenuTextStyle } from '../Styles/Styles';

interface myProps {
  onClick: (type: number) => void;
}
const size = 55;
const MenuButtons: React.FC<myProps> = ({ onClick }) => {
  return (
    <View
      style={{
        elevation: 100,
        alignItems: 'center',
        width: '100%',
        flexDirection: 'row',
        backgroundColor: 'white',
      }}
    >
      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={() => onClick(1)}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
          }}
        >
          <MyOffer
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={size}
            height={size}
          ></MyOffer>
          <Text style={MenuTextStyle.main_Container}> My Offers</Text>
        </View>
      </TouchableHighlight>

      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={() => onClick(2)}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
          }}
        >
          <Taxi
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={size}
            height={size}
          ></Taxi>
          <Text style={MenuTextStyle.main_Container}> Taxi</Text>
        </View>
      </TouchableHighlight>

      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={() => onClick(3)}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
          }}
        >
          <Luckygame
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={size}
            height={size}
          ></Luckygame>
          <Text style={MenuTextStyle.main_Container}> Lucky Game</Text>
        </View>
      </TouchableHighlight>

      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={() => onClick(4)}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
          }}
        >
          <OnlineSvg
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={size}
            height={size}
          ></OnlineSvg>
          <Text style={MenuTextStyle.main_Container}> Online</Text>
        </View>
      </TouchableHighlight>
      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={() => onClick(5)}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
          }}
        >
          <More
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={size}
            height={size}
          ></More>
          <Text style={MenuTextStyle.main_Container}> More</Text>
        </View>
      </TouchableHighlight>
    </View>
  );
};
export default React.memo(MenuButtons);
