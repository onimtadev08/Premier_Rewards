import React from 'react';
import { Text, View } from 'react-native';
import { style } from '../Styles/Styles';
import { BottomStack } from '../Components/Navigation';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

interface myStates {}

type myProps = BottomTabScreenProps<BottomStack, 'Messages'>;
class MessagesScreen extends React.Component<myProps, myStates> {
  constructor(props: myProps) {
    super(props);
  }
  render() {
    return (
      <View style={style.main_Container}>
        <Text
          style={{
            color: 'black',
            fontSize: 50,
          }}
        >
          MessagesScreen
        </Text>
      </View>
    );
  }
}
export default React.memo(MessagesScreen);
