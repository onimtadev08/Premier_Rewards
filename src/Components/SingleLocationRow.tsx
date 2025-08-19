import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import React, { FC } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface SingleLocationRowProps {
  mainLocationTitle: String;
  subLocationTitle: String;
  onPress?: () => void;
}

const SingleLocationRow: FC<SingleLocationRowProps> = ({
  mainLocationTitle = 'Main location title',
  subLocationTitle = 'No Sub location',
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <View
        style={{
          flexDirection: 'row',
          marginLeft: 5,
          marginTop: 10,
          borderWidth: 1,
          borderColor: 'black',
          padding: 5,
          paddingTop: 12,
          paddingBottom: 12,
          borderRadius: 5,
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 45,

            borderRadius: 45 / 2,

            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FontAwesome6
            name="location-dot"
            size={20}
            color={'black'}
            iconStyle="solid"
          />
        </View>

        <View
          style={{
            flex: 1,
            marginLeft: 5,
            marginRight: 20,
          }}
        >
          <Text
            style={{
              fontFamily: 'Asap-Bold',
              color: 'black',
              fontWeight: 'bold',
              fontSize: 18,
            }}
          >
            {mainLocationTitle}
          </Text>
          <Text style={{ fontFamily: 'Asap-Medium', color: 'black' }}>
            {subLocationTitle}
          </Text>
          {/* <View
            style={{
              height: 1,
              backgroundColor: 'white',
              marginTop: 10,
              marginBottom: 5,
            }}
          /> */}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default SingleLocationRow;
