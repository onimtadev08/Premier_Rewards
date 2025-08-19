import React from 'react';
import { Modal, View } from 'react-native';
import * as Progress from 'react-native-progress';

interface myProps {
  isShow: boolean;
}

const Loader: React.FC<myProps> = ({ isShow }) => {
  return (
    <Modal transparent={true} visible={isShow} animationType="fade">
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
  );
};

export default React.memo(Loader);
