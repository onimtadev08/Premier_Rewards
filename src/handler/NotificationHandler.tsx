import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { handleMessageReceive } from './MessageHander';
import Sound from 'react-native-sound';
import { ColorFirst } from '../data/data';
import { showMessage } from 'react-native-flash-message';
let clickSoundRef: Sound | null = null;
export const setupNotifications = ({
  onNotification,
}: {
  onNotification: (data: string) => void;
}) => {
  function playSoundNShowMessage(hostName: string) {
    if (clickSoundRef === null) {
      clickSoundRef = new Sound(
        'newnotification.mp3',
        Sound.MAIN_BUNDLE,
        error => {
          if (error) {
            console.error(error);
          }
        },
      );
    }

    // loaded successfully
    console.log(
      'duration in seconds: ' +
        clickSoundRef?.getDuration() +
        'number of channels: ' +
        clickSoundRef?.getNumberOfChannels(),
    );

    // Load sound only once
    if (clickSoundRef) {
      clickSoundRef.setVolume(0.1);
      clickSoundRef.play(success => {
        if (success) {
          clickSoundRef?.setVolume(1.0);
          //      clickSoundRef?.release();
        }
      });
    }

    showMessage({
      titleStyle: { textAlign: 'center' },
      textStyle: { textAlign: 'center' },
      style: {
        backgroundColor: ColorFirst,
        margin: 5,
      },
      message: 'Hello',
      description: 'You Have Received A Message from ' + hostName,
      type: 'default',
      autoHide: true,
      animated: true,
      floating: true,
      hideStatusBar: false,
      duration: 5000,
      onPress: async () => {
        if (hostName) {
          onNotification(
            JSON.stringify({
              status: true,
              data: { isShowMSG: true },
              HostName: hostName,
            }),
          );
        }
      },
    });
  }

  messaging()
    .getToken()
    .then(async token => {
      await AsyncStorage.setItem('FMCToken', token).then(async () => {
        const data = await AsyncStorage.getItem('FMCToken');
        console.log(data, ' : FMCToken');
      });
    });
  let check_fmc_id = 0;
  messaging().onMessage(async remoteMessage => {
    if (remoteMessage.data) {
      if (Number(check_fmc_id) !== Number(remoteMessage.data._id)) {
        check_fmc_id = Number(remoteMessage.data._id);
        if (Number(remoteMessage.data.msg_type) === 21) {
          const ride_id = JSON.parse(
            remoteMessage.data.Details as string,
          ).RideID;
          await AsyncStorage.setItem('RideID', ride_id);
          onNotification(
            JSON.stringify({
              status: true,
              data: {
                isTaxiAllocated: true,
              },
              ride_id: ride_id,
            }),
          );
        } else if (Number(remoteMessage.data.msg_type) === 11) {
          console.log(
            Number(check_fmc_id) + ' : ' + Number(remoteMessage.data._id),
          );

          const hostName = JSON.parse(
            remoteMessage.data.Details as string,
          ).hostName;
          const fmc_data = await handleMessageReceive(remoteMessage);

          onNotification(
            JSON.stringify({
              status: true,
              data: fmc_data ? fmc_data : remoteMessage.data.Details,
              HostName: hostName,
            }),
          );

          playSoundNShowMessage(hostName);
        }
      }
    } else {
      console.error('remoteMessage Data Not Found');
    }
  });

  messaging().setBackgroundMessageHandler(async remoteMessage => {
    // if (remoteMessage.data) {
    //   if (remoteMessage.data.msg_type === '21') {
    //     const ride_id = JSON.parse(remoteMessage.data.Details).RideID;
    //     await AsyncStorage.setItem('RideID', ride_id);
    //   } else if (Number(remoteMessage.data.msg_type) === 11) {
    //     const fmc_msg_data = JSON.parse(remoteMessage.data.Details);
    //     const hostName = fmc_msg_data.hostName;
    //     await AsyncStorage.setItem('HostName', hostName);
    //     await handleMessageReceive(remoteMessage);
    //   }
    // }
  });

  messaging().onNotificationOpenedApp(async remoteMessage => {
    //    const screenToNavigate = remoteMessage.data?.screen; // Assuming 'screen' is in your data payload

    //   Alert.alert('onNotificationOpenedApp' + JSON.stringify(remoteMessage));

    if (remoteMessage.data) {
      if (Number(remoteMessage.data.msg_type) === 21) {
        const ride_id = JSON.parse(remoteMessage.data.Details as string).RideID;
        await AsyncStorage.setItem('RideID', ride_id);
        onNotification(
          JSON.stringify({
            status: true,
            data: {
              isTaxiAllocated: true,
            },
            ride_id: ride_id,
          }),
        );
      } else if (Number(remoteMessage.data.msg_type) === 11) {
        const fmc_msg_data = JSON.parse(remoteMessage.data.Details as string);
        const hostName: string = fmc_msg_data.hostName as string;
        const fmc_data = await handleMessageReceive(remoteMessage);

        onNotification(
          JSON.stringify({
            status: true,
            data: {
              isShowMSG: true,
              fmc_data: fmc_data ? fmc_data : remoteMessage.data.Details,
            },
            HostName: hostName,
          }),
        );
      }
    }
  });

  messaging()
    .getInitialNotification()
    .then(async remoteMessage => {
      //     Alert.alert('Initial notification: : ' + JSON.stringify(remoteMessage));
      if (remoteMessage) {
        if (remoteMessage.data) {
          if (Number(remoteMessage.data.msg_type) === 21) {
            const ride_id = JSON.parse(
              remoteMessage.data.Details as string,
            ).RideID;
            await AsyncStorage.setItem('RideID', ride_id);
            onNotification(
              JSON.stringify({
                status: true,
                data: {
                  isTaxiAllocated: true,
                },
                ride_id: ride_id,
              }),
            );
          } else if (Number(remoteMessage.data.msg_type) === 11) {
            const fmc_msg_data = JSON.parse(
              remoteMessage.data.Details as string,
            );
            const hostName: string = fmc_msg_data.hostName as string;
            const fmc_data = await handleMessageReceive(remoteMessage);

            onNotification(
              JSON.stringify({
                status: true,
                data: {
                  isShowMSG: true,
                  fmc_data: fmc_data ? fmc_data : remoteMessage.data.Details,
                },
                HostName: hostName,
              }),
            );
          }
        }
      }
    });
};
