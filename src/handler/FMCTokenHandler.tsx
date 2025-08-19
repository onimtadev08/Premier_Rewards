import AsyncStorage from '@react-native-async-storage/async-storage';
import { SetFMCToken, SyncFMCToken } from '../api/FirebaseApi';
import messaging from '@react-native-firebase/messaging';
import { Alert, AlertButton } from 'react-native';
export const FMChandle = async (PlayerID: string) => {
  const FMCToken = await AsyncStorage.getItem('FMCToken');
  const MID = PlayerID ? PlayerID : await AsyncStorage.getItem('MID');
  console.log(FMCToken, ' : FMCToken FMChandle');

  if (FMCToken) {
    return saveFmcToken(FMCToken, MID ? MID : '');
  } else {
    messaging()
      .getToken()
      .then(async token => {
        await AsyncStorage.setItem('FMCToken', token).then(async () => {
          console.log(token, ' : token FMCToken');
          return saveFmcToken(token, MID ? MID : '');
        });
      });
  }
};

async function saveFmcToken(FMCToken: string, MID: string) {
  try {
    const Mname = await AsyncStorage.getItem('strMName');
    if (FMCToken?.length ? FMCToken?.length : 0 > 0) {
      const result = await SetFMCToken(
        MID ? MID : '',
        FMCToken ? FMCToken : '',
      );
      console.log('saveFmcToken : ', result);

      if (result) {
        await SyncFMCToken(MID, Mname ? Mname : '', '', FMCToken);
        return true;
      }
    } else {
      const btn: AlertButton = {
        text: 'Yes',
        onPress: () => {
          return true;
        },
      };
      const btn2: AlertButton = {
        text: 'Try again',
        onPress: () => {
          return false;
        },
      };
      Alert.alert(
        'FMC Token Not Found',
        'Do you want to continue with out FMC Token ? ',
        [btn, btn2],
      );
    }
  } catch (error: any) {
    console.error(error);
    throw new Error(error.message);
  }
}
