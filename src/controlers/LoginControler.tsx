import AsyncStorage from '@react-native-async-storage/async-storage';
import { TempLogin } from '../api/Api';
import { FMChandle } from '../handler/FMCTokenHandler';

export async function Login(
  PlayerID: string,
  PIN: string,
  Method: string,
): Promise<any> {
  try {
    const result = await TempLogin(PlayerID, PIN, Method);

    if (result.strRturnRes) {
      AsyncStorage.setItem('Token', result.strToken.access_token);
      AsyncStorage.setItem('MID', result.strReturnMID);
      AsyncStorage.setItem('LOGINMID', result.strReturnMID);
      AsyncStorage.setItem('Email', result.strEMail);
      AsyncStorage.setItem('strMName', result.strMName);
      AsyncStorage.setItem('PIN', PIN);
      AsyncStorage.setItem('Login', 'true');
      if (Method === 'TEMP') {
        AsyncStorage.setItem('Method', '0');
      } else {
        AsyncStorage.setItem('Method', '1');
      }

      const data = await AsyncStorage.getItem('FMCToken');

      if (data) {
        console.log(data, ' : FMCToken');
        FMChandle(result.strReturnMID);
      }

      return { Status: true, PlayerID: result.strReturnMID };

      //    this.getOtp();
    } else {
      return { Status: false, PlayerID: '' };
    }
  } catch (error) {
    throw new Error('Server Connection error');
  }
}
