import { getHostChatId } from '../utilitis/utilities';
import { GiftedChat, IMessage, User } from 'react-native-gifted-chat';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Hosts } from '../model/model';
import { getHostApi } from '../api/Api';

export async function handleMessageReceive(remoteMessage: any): Promise<any> {
  try {
    const fmc_msg_data = JSON.parse(remoteMessage.data.Details);
    // Alert.alert(JSON.stringify(fmc_msg_data));

    // Extract host mobile from FCM data (you need to ensure this is sent from server)
    const hostName: string = fmc_msg_data.hostName as string; // fallback
    const hostChatId = getHostChatId(hostName);

    const sender_data = await getHostData(hostName);

    const msg_data: IMessage = {
      _id: Number(remoteMessage.data._id as string),
      text: fmc_msg_data.Message as string,
      createdAt: new Date(Date.now()),
      user: sender_data ? sender_data : ({} as User),
    };

    // Get existing messages for this host
    const existingMessages = await AsyncStorage.getItem(`chat_${hostChatId}`);

    if (!existingMessages?.includes(fmc_msg_data._id as string)) {
      let currentMessages: IMessage[] = existingMessages
        ? JSON.parse(existingMessages)
        : [];

      // Add new message using GiftedChat.append to maintain proper order
      const updatedMessages = GiftedChat.append(currentMessages, [msg_data]);

      // Save updated messages back to AsyncStorage
      await AsyncStorage.setItem(
        `chat_${hostChatId}`,
        JSON.stringify(updatedMessages),
      ).then(() => {
        return JSON.stringify(fmc_msg_data);
      });
    }
  } catch (error) {
    console.error('Error saving FCM message:', error);
  }
}

const getHostData = async (hostName: string): Promise<User> => {
  try {
    let user_data: User = {} as User;
    let filter_data: Hosts | null = null;

    // Wait for AsyncStorage operation to complete
    const data = await AsyncStorage.getItem('myHost');

    if (data) {
      const hostsArray = JSON.parse(data);
      filter_data =
        hostsArray.find((host: Hosts) => host.M_Name === hostName) || null;
      if (!filter_data) {
        const result: any = await getHostApi();
        if (result.strRturnRes) {
          const apiHostsArray = result.data;
          filter_data =
            apiHostsArray.find((host: Hosts) => host.M_Name === hostName) ||
            null;
          await AsyncStorage.setItem('myHost', JSON.stringify(result.data));
        }
      }
    } else {
      const result: any = await getHostApi();
      if (result.strRturnRes) {
        const apiHostsArray = result.data;
        filter_data =
          apiHostsArray.find((host: Hosts) => host.M_Name === hostName) || null;
        await AsyncStorage.setItem('myHost', JSON.stringify(result.data));
      }
    }
    if (filter_data) {
      user_data = {
        avatar: filter_data.Img_Url,
        name: filter_data.M_Name,
        _id: 2,
      };
    }

    return user_data;
  } catch (err) {
    console.error('getHostData : ', err);
    throw new Error('Server Connection error');
  }
};
