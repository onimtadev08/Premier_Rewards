/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/self-closing-comp */
import React, { useState, useEffect } from 'react';
import {
  Image,
  Modal,
  Platform,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  Alert,
  PermissionsAndroid,
  Linking,
  StyleSheet,
} from 'react-native';
import {
  IMessage,
  InputToolbar,
  Send,
  Bubble,
  MessageText,
  GiftedChat,
} from 'react-native-gifted-chat';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  launchImageLibrary,
  launchCamera,
  ImagePickerResponse,
} from 'react-native-image-picker';
// import DocumentPicker from 'react-native-document-picker';
import Share from 'react-native-share';

import { ColorFirst, ColorFour } from '../data/data';
import { SendMessage } from '../api/FirebaseApi';
import { Hosts } from '../model/model';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import MessageContext from '../conext/message';
import ImagePreview from '../Components/ImagePreview';
import DocumentPreview from '../Components/DocumentPreview';

interface props {
  visible: boolean;
  onClose: () => void;
  selectedHostName: string;
}

const ChatModal: React.FC<props> = ({ visible, onClose, selectedHostName }) => {
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [previewImageUri, setPreviewImageUri] = useState('');
  const [showDocumentPreview, setShowDocumentPreview] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<any>(null);
  const Message = React.useContext(MessageContext);
  const [chatMessages, setchatMessages] = useState<IMessage[]>([]);
  const [selectedHost, setSelectedHost] = useState<Hosts>();

  useEffect(() => {
    const getChat = async (hostName: string) => {
      if (selectedHostName) {
        const myHost = await AsyncStorage.getItem('myHost');

        const myHostdata: Hosts[] = JSON.parse(myHost as string);

        if (myHostdata) {
          const host: Hosts | null =
            myHostdata.find((host: Hosts) => host.M_Name === hostName) || null;

          if (host) {
            const hostChatId = await getHostChatId(host.M_Name);
            const freshMessages = await loadMessagesFromStorage(hostChatId);

            let initialMessages: IMessage[] = [];

            if (freshMessages.length === 0) {
              // If no stored messages, create initial greeting message
              initialMessages = [
                {
                  _id: Math.round(Math.random() * 1000000).toString(),
                  text: 'Hello! How can I help you today?',
                  createdAt: new Date(),
                  user: {
                    _id: 2,
                    name: host.M_Name,
                    avatar: host.Img_Url,
                  },
                },
              ];
              // Save the initial message to AsyncStorage
              await saveMessagesToStorage(hostChatId, initialMessages);
            } else {
              initialMessages = freshMessages;
            }

            setSelectedHost(host);
            setchatMessages(initialMessages);
          }
        }
      }
    };

    getChat(selectedHostName);
  }, [Message, selectedHostName]);

  // Helper function to generate unique chat ID for each host
  const getHostChatId = (hostMobile: string): string => {
    return `host_${hostMobile.replace(' ', '').split('/')[0]}`;
  };

  const saveMessagesToStorage = async (
    hostChatId: string,
    messages: IMessage[],
  ) => {
    try {
      await AsyncStorage.setItem(
        `chat_${hostChatId}`,
        JSON.stringify(messages),
      );
    } catch (error) {
      console.error('Error saving messages to AsyncStorage:', error);
    }
  };

  const loadMessagesFromStorage = async (
    hostChatId: string,
  ): Promise<IMessage[]> => {
    try {
      const storedMessages = await AsyncStorage.getItem(`chat_${hostChatId}`);
      return storedMessages ? JSON.parse(storedMessages) : [];
    } catch (error) {
      console.error('Error loading messages from AsyncStorage:', error);
      return [];
    }
  };

  const onSend = async (messages: IMessage[] = []) => {
    if (!selectedHost) return;

    const hostChatId = getHostChatId(selectedHost.M_Name);

    // Always load fresh messages from storage first to ensure we have the latest
    const freshMessages = await loadMessagesFromStorage(hostChatId);

    // Use GiftedChat.append to maintain proper message order
    const newMessages = GiftedChat.append(freshMessages, messages);

    setchatMessages(newMessages);
    // Save to AsyncStorage
    await saveMessagesToStorage(hostChatId, newMessages);

    const MID = await AsyncStorage.getItem('MID');
    SendMessage(MID ? MID : '', selectedHost.M_Name, messages[0].text);
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission to take photos',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const selectImage = () => {
    Alert.alert('Select Image', 'Choose an option', [
      { text: 'Camera', onPress: openCamera },
      { text: 'Gallery', onPress: openGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert(
        'Permission denied',
        'Camera permission is required to take photos',
      );
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      handleImageResponse,
    );
  };

  const openGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      handleImageResponse,
    );
  };

  const handleImageResponse = (response: ImagePickerResponse) => {
    if (response.assets && response.assets[0]) {
      const asset = response.assets[0];
      const message: IMessage = {
        _id: Math.round(Math.random() * 1000000),
        text: '',
        createdAt: new Date(),
        user: {
          _id: 1,
        },
        image: asset.uri,
      };
      onSend([message]);
    }
  };

  // const selectDocument = async () => {
  //   try {
  //     const result = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.allFiles],
  //       allowMultiSelection: false,
  //     });

  //     const file = result[0];
  //     if (file) {
  //       setShowDocumentPreview(true);
  //       setPreviewDocument({
  //         uri: file.uri,
  //         name: file.name,
  //         size: file.size,
  //         type: file.type,
  //       });
  //     }
  //   } catch (err) {
  //     if (DocumentPicker.isCancel(err)) {
  //       // User cancelled
  //     } else {
  //       Alert.alert('Error', 'Failed to select document');
  //     }
  //   }
  // };

  const sendPreviewedDocument = (document: any, caption?: string) => {
    const messageText = caption
      ? `📎 ${document.name}\n${caption}`
      : `📎 ${document.name}`;

    const message: any = {
      _id: Math.round(Math.random() * 1000000),
      text: messageText,
      createdAt: new Date(),
      user: { _id: 1 },
      documentUri: document.uri,
      documentName: document.name,
      documentSize: document.size,
      documentType: document.type,
    };

    onSend([message]);
  };

  const closeDocumentPreview = () => {
    setShowDocumentPreview(false);
    setPreviewDocument(null);
  };

  const openImagePreview = (uri: string) => {
    setShowImagePreview(true);
    setPreviewImageUri(uri);
  };

  const closeImagePreview = () => {
    setShowImagePreview(false);
    setPreviewImageUri('');
  };

  const renderMessageImage = (props: any) => {
    const { currentMessage } = props;
    if (!currentMessage || !currentMessage.image) return null;
    return (
      <TouchableOpacity onPress={() => openImagePreview(currentMessage.image)}>
        <Image
          source={{ uri: currentMessage.image }}
          style={{ width: 150, height: 150, borderRadius: 10, margin: 3 }}
          resizeMode="cover"
        />
      </TouchableOpacity>
    );
  };

  const renderInputToolbar = (props: any) => {
    return (
      <View style={styles.inputToolbarContainer}>
        <View style={styles.actionButtonsContainer}>
          {/* <TouchableOpacity style={styles.actionButton} onPress={selectImage}>
            <FontAwesome6
              name="camera"
              size={24}
              color="#666"
              iconStyle="solid"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            // onPress={selectDocument}
          >
            <FontAwesome6
              name="paperclip"
              size={24}
              color="#666"
              iconStyle="solid"
            />
          </TouchableOpacity> */}
        </View>
        <InputToolbar {...props} containerStyle={styles.inputToolbar} />
      </View>
    );
  };

  const renderSend = (props: any) => {
    return (
      <Send {...props}>
        <View style={styles.sendButton}>
          <FontAwesome6 name="paper-plane" size={20} color="#007AFF" />
        </View>
      </Send>
    );
  };

  const renderBubble = (props: any) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: '#000000',
          },
          left: {
            backgroundColor: '#FFFFFF',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 1,
            elevation: 210,
          },
        }}
        textStyle={{
          right: {
            color: '#FFFFFF',
          },
          left: {
            color: '#000000',
          },
        }}
      />
    );
  };

  const getMimeType = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      mp4: 'video/mp4',
      mov: 'video/quicktime',
      avi: 'video/x-msvideo',
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      zip: 'application/zip',
      rar: 'application/x-rar-compressed',
      txt: 'text/plain',
    };
    return mimeTypes[extension || ''] || 'application/octet-stream';
  };

  const handleDocumentPress = async (message: any) => {
    const fileName =
      message.documentName || message.text.replace('📎 ', '').split('\n')[0];
    const fileUri = message.documentUri;

    if (!fileUri) {
      Alert.alert('Document', fileName);
      return;
    }

    try {
      // Use Share API for document opening
      const shareOptions = {
        title: 'Open Document',
        message: `Open: ${fileName}`,
        url: fileUri,
        type: message.documentType || getMimeType(fileName),
        filename: fileName,
      };

      await Share.open(shareOptions);
    } catch (shareError) {
      console.error('Error with Share API:', shareError);

      // Fallback to Linking API
      try {
        const supported = await Linking.canOpenURL(fileUri);
        if (supported) {
          await Linking.openURL(fileUri);
        }
      } catch (linkingError) {
        console.error('Error with Linking API:', linkingError);
        Alert.alert(
          'Error',
          'Unable to open document. Please try installing a compatible app.',
        );
      }
    }
  };

  const getFileSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024)
      return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const renderMessageText = (props: any) => {
    const { currentMessage } = props;

    if (
      currentMessage &&
      currentMessage.text &&
      currentMessage.text.startsWith('📎 ')
    ) {
      const textParts = currentMessage.text.split('\n');
      const fileName = textParts[0].replace('📎 ', '');
      const caption = textParts.slice(1).join('\n');

      const fileSize = currentMessage.documentSize
        ? getFileSize(currentMessage.documentSize)
        : '';

      return (
        <View style={styles.documentMessageContainer}>
          <TouchableOpacity
            style={styles.documentMessageContent}
            onPress={() => handleDocumentPress(currentMessage)}
          >
            <View style={styles.documentIcon}>
              <FontAwesome6 name={'file'} size={24} color="#007AFF" />
            </View>
            <View style={styles.documentDetails}>
              <Text style={styles.documentFileName} numberOfLines={1}>
                {fileName}
              </Text>
              {fileSize && (
                <Text style={styles.documentFileSize}>{fileSize}</Text>
              )}
              <Text style={styles.documentAction}>
                {Platform.OS === 'ios' ? 'Tap for info' : 'Tap to open'}
              </Text>
            </View>
          </TouchableOpacity>
          {caption && <Text style={styles.documentCaption}>{caption}</Text>}
        </View>
      );
    }

    return <MessageText {...props} />;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
      statusBarTranslucent={true}
    >
      <SafeAreaView style={styles.chatModalContainer}>
        <View style={{ flex: 1, backgroundColor: '#e2dedeff' }}>
          {/* Header */}
          <View style={styles.chatHeader}>
            <View style={styles.hostInfo}>
              <Image
                source={{ uri: selectedHost?.Img_Url }}
                style={styles.hostAvatar}
              />
              <View>
                {/* <Text style={styles.headerHostName}>{Message}</Text> */}
                <Text style={styles.headerHostName}>
                  {selectedHost?.M_Name}
                </Text>
                <Text style={styles.headerHostLanguage}>
                  {selectedHost?.M_Language}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setSelectedHost(undefined);
                setchatMessages([]);
                onClose();
              }}
            >
              <FontAwesome6
                name="xmark"
                size={24}
                color={ColorFirst}
                iconStyle="solid"
              />
            </TouchableOpacity>
          </View>

          {/* Chat */}
          <GiftedChat
            messages={chatMessages}
            onSend={onSend}
            user={{
              _id: 1,
            }}
            renderInputToolbar={renderInputToolbar}
            renderMessageImage={renderMessageImage}
            renderSend={renderSend}
            renderBubble={renderBubble}
            renderMessageText={renderMessageText}
            placeholder="Type a message..."
            alwaysShowSend
            bottomOffset={Platform.OS === 'android' ? 24 : 0}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </SafeAreaView>

      {/* Image Preview */}
      <ImagePreview
        visible={showImagePreview}
        imageUri={previewImageUri}
        onClose={closeImagePreview}
      />

      {/* Document Preview */}
      <DocumentPreview
        visible={showDocumentPreview}
        document={previewDocument}
        onClose={closeDocumentPreview}
        onSend={sendPreviewedDocument}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  chatModalContainer: {
    flex: 1,
    backgroundColor: ColorFour,
    height: '100%',
    //marginTop: 40,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    ...Platform.select({
      android: {
        elevation: 4,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  headerHostName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  headerHostLanguage: {
    fontSize: 14,
    color: '#ccc',
  },
  closeButton: {
    padding: 8,
  },
  inputToolbarContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    //borderRadius: 20,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 8 : 4,
    backgroundColor: ColorFour,
    elevation: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  inputToolbar: {
    width: '100%',
    flex: 1,
    borderRadius: 20,
    borderTopWidth: 0,
    marginHorizontal: 0,
    minHeight: 44,
    ...Platform.select({
      android: {
        paddingTop: 6,
      },
    }),
  },
  sendButton: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: 2,
    marginBottom: Platform.OS === 'android' ? 8 : 0,
    width: '90%',
    height: '100%',
  },
  documentMessageContainer: {
    padding: 8,
    minWidth: 200,
    maxWidth: 280,
  },
  documentMessageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  documentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentDetails: {
    flex: 1,
  },
  documentFileName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  documentFileSize: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  documentAction: {
    fontSize: 11,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  documentCaption: {
    fontSize: 14,
    color: 'white',
    marginTop: 8,
    paddingHorizontal: 4,
    lineHeight: 18,
  },
});

export default React.memo(ChatModal);
