/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  TouchableHighlight,
} from 'react-native';
import React from 'react';
import { MenuTextStyle } from '../Styles/Styles';

const { width: screenWidth } = Dimensions.get('window');

interface myProps {
  title: string;
  svg: React.ComponentType<any>; // More specific type for SVG component
  onPress?: () => void;
}

const MainMenuButton: React.FC<myProps> = ({
  title,
  svg: SvgComponent,
  onPress,
}) => {
  React.useEffect(() => {
    // Font.loadAsync({
    // 'MyCustomFont': require('./assets/fonts/Ubuntu-Italic.ttf'),
    // }).then(() => {
    // // setFontLoaded(true);
    // });
  }, []);

  return (
    <View style={{ height: '100%', alignItems: 'center', marginBottom: -15 }}>
      <TouchableHighlight
        style={{ flex: 1, alignItems: 'center' }}
        underlayColor={'transparent'}
        onPress={onPress}
      >
        <View
          style={{
            elevation: 50,
            alignItems: 'center',
            marginRight: 15,
          }}
        >
          <SvgComponent
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.2,
              shadowRadius: 0.8,
            }}
            width={60}
            height={60}
          />
          <Text style={MenuTextStyle.main_Container}>{title}</Text>
        </View>
      </TouchableHighlight>
    </View>
  );
};

export default React.memo(MainMenuButton);
