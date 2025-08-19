import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  PermissionsAndroid,
} from 'react-native';

// Import required libraries for file operations
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import FileViewer from 'react-native-file-viewer-turbo';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

interface DocumentPreviewProps {
  visible: boolean;
  document: any;
  onClose: () => void;
  onSend?: (document: any, caption?: string) => void; // Add onSend prop
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  visible,
  document,
  onClose,
  onSend, // Add onSend prop
}) => {
  const [caption, setCaption] = useState('');
  const [showCaptionInput, setShowCaptionInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'document-text';
      case 'doc':
      case 'docx':
        return 'document-text';
      case 'xls':
      case 'xlsx':
        return 'grid';
      case 'ppt':
      case 'pptx':
        return 'easel';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'image';
      case 'mp4':
      case 'mov':
      case 'avi':
        return 'videocam';
      case 'mp3':
      case 'wav':
        return 'musical-notes';
      case 'zip':
      case 'rar':
        return 'archive';
      default:
        return 'document';
    }
  };

  const getFileSize = (size: number) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024)
      return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const getFileExtension = (fileName: string) => {
    return fileName.split('.').pop()?.toUpperCase() || 'FILE';
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const apiLevel = Platform.Version;

        if (apiLevel >= 33) {
          const permissions = [
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
          ];

          const results = await PermissionsAndroid.requestMultiple(permissions);
          return Object.values(results).some(
            result => result === PermissionsAndroid.RESULTS.GRANTED,
          );
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: 'Storage Permission Required',
              message: 'This app needs access to storage to open documents',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn('Permission request error:', err);
        return false;
      }
    }
    return true;
  };

  const handleOpenDocument = async () => {
    if (!document?.uri) {
      Alert.alert('Error', 'Document path not available');
      return;
    }

    setIsLoading(true);

    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Storage permission is required to open documents',
        );
        setIsLoading(false);
        return;
      }

      let filePath = document.uri;
      console.log('Original file path:', filePath);

      if (Platform.OS === 'ios') {
        if (filePath.startsWith('file://')) {
          filePath = filePath.replace('file://', '');
        }

        if (filePath.includes('%')) {
          filePath = decodeURIComponent(filePath);
        }

        if (!filePath.startsWith('/')) {
          const documentsPath = RNFS.DocumentDirectoryPath;
          filePath = `${documentsPath}/${filePath}`;
        }
      } else {
        if (filePath.startsWith('file://')) {
          filePath = filePath.replace('file://', '');
        } else if (filePath.startsWith('content://')) {
          const fileName = document.name || `temp_document_${Date.now()}`;
          const tempPath = `${RNFS.CachesDirectoryPath}/${fileName}`;

          try {
            await RNFS.copyFile(filePath, tempPath);
            filePath = tempPath;
            console.log('Copied to temp path:', filePath);
          } catch (copyError) {
            console.error('Error copying file:', copyError);
            try {
              await FileViewer.open(document.uri, {
                showOpenWithDialog: true,
                showAppsSuggestions: true,
                displayName: document.name,
              });
              setIsLoading(false);
              return;
            } catch (directError) {
              console.error('Direct content URI open failed:', directError);
              Alert.alert('Error', 'Unable to access the document');
              setIsLoading(false);
              return;
            }
          }
        }
      }

      console.log('Final file path:', filePath);

      if (!filePath.startsWith('content://')) {
        const fileExists = await RNFS.exists(filePath);
        console.log('File exists:', fileExists);

        if (!fileExists) {
          try {
            await FileViewer.open(document.uri, {
              showOpenWithDialog: true,
              showAppsSuggestions: true,
              displayName: document.name,
            });
            setIsLoading(false);
            return;
          } catch (originalUriError) {
            console.error('Original URI open failed:', originalUriError);
            Alert.alert('Error', 'Document file not found');
            setIsLoading(false);
            return;
          }
        }
      }

      await FileViewer.open(filePath, {
        showOpenWithDialog: true,
        showAppsSuggestions: true,
        displayName: document.name,
      });
    } catch (error) {
      console.error('Error opening document:', error);

      let errorMessage = 'Unable to open document. ';

      if (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof (error as any).message === 'string'
      ) {
        const errorMsg = (error as any).message;
        if (errorMsg.includes('No app associated')) {
          errorMessage += 'Please install an app that can open this file type.';
        } else if (errorMsg.includes('File does not exist')) {
          errorMessage += 'The file was not found.';
        } else {
          errorMessage += 'Please try again or install a compatible app.';
        }
      } else {
        errorMessage += 'Please try again or install a compatible app.';
      }

      Alert.alert('Cannot Open Document', errorMessage, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share Instead', onPress: () => shareDocument() },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const shareDocument = async () => {
    if (!document?.uri) {
      Alert.alert('Error', 'Document not available for sharing');
      return;
    }

    try {
      let shareUri = document.uri;

      if (
        Platform.OS === 'ios' &&
        !shareUri.startsWith('file://') &&
        !shareUri.startsWith('content://')
      ) {
        shareUri = `file://${shareUri}`;
      }

      const shareOptions = {
        title: 'Share Document',
        message: `Sharing: ${document.name}`,
        url: shareUri,
        type: document.type || getMimeType(document.name),
        filename: document.name,
      };

      console.log('Sharing with options:', shareOptions);
      await Share.open(shareOptions);
    } catch (error) {
      console.error('Error sharing document:', error);
      if (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        typeof (error as any).message === 'string' &&
        (error as any).message !== 'User did not share'
      ) {
        Alert.alert('Share Error', 'Unable to share the document');
      }
    }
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

  // Fixed handleSend function
  const handleSend = () => {
    if (onSend) {
      // Call the onSend callback with document and caption
      onSend(document, caption);
    }
    // Clear form and close modal
    setCaption('');
    setShowCaptionInput(false);
    onClose();
  };

  const handleClose = () => {
    setCaption('');
    setShowCaptionInput(false);
    onClose();
  };

  if (!document) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
            <FontAwesome6
              name="xmark"
              size={24}
              color="white"
              iconStyle="solid"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Send Document</Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowCaptionInput(!showCaptionInput)}
          >
            <FontAwesome6 name="comment" size={20} color="white" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.previewContainer}>
            <View style={styles.documentCard}>
              <View style={styles.documentHeader}>
                <View style={styles.iconContainer}>
                  <FontAwesome6
                    name={'paperclip'}
                    size={35}
                    color="#007AFF"
                    iconStyle="solid"
                  />
                  <Text style={styles.fileExtension}>
                    {getFileExtension(document.name)}
                  </Text>
                </View>

                <View style={styles.documentInfo}>
                  <Text style={styles.documentName} numberOfLines={2}>
                    {document.name}
                  </Text>
                  <Text style={styles.documentSize}>
                    {document.size
                      ? getFileSize(document.size)
                      : 'Unknown size'}
                  </Text>
                  <Text style={styles.documentType}>
                    {document.type || getMimeType(document.name)}
                  </Text>
                </View>
              </View>

              <View style={styles.previewActions}>
                <TouchableOpacity
                  style={[
                    styles.previewButton,
                    isLoading && styles.buttonDisabled,
                  ]}
                  onPress={handleOpenDocument}
                  disabled={isLoading}
                >
                  <FontAwesome6
                    name={isLoading ? 'hourglass' : 'hourglass'}
                    size={20}
                    color={isLoading ? '#999' : '#007AFF'}
                  />
                  <Text
                    style={[
                      styles.previewButtonText,
                      isLoading && styles.buttonTextDisabled,
                    ]}
                  >
                    {isLoading ? 'Opening...' : 'Open Document'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.previewButton, styles.shareButton]}
                  onPress={shareDocument}
                >
                  <FontAwesome6
                    name="share"
                    size={20}
                    color="#4CAF50"
                    iconStyle="solid"
                  />
                  <Text
                    style={[styles.previewButtonText, styles.shareButtonText]}
                  >
                    Share Document
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {showCaptionInput && (
              <View style={styles.captionContainer}>
                <TextInput
                  style={styles.captionInput}
                  placeholder="Add a caption..."
                  placeholderTextColor="#999"
                  value={caption}
                  onChangeText={setCaption}
                  multiline
                  maxLength={200}
                />
              </View>
            )}

            <View style={styles.infoNote}>
              <FontAwesome6
                name="info"
                size={16}
                color="#4CAF50"
                iconStyle="solid"
              />
              <Text style={styles.infoNoteText}>
                Tap "Open Document" to view the file with your preferred app, or
                "Share" to send it directly.
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Text style={styles.sendButtonText}>Send</Text>
            <FontAwesome6 name="paper-plane" size={20} color="black" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'space-between',
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  previewContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    justifyContent: 'center',
  },
  documentCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      android: {
        elevation: 8,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
    }),
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    position: 'relative',
  },
  fileExtension: {
    position: 'absolute',
    bottom: 2,
    fontSize: 8,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  documentSize: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  documentType: {
    fontSize: 12,
    color: '#999',
  },
  previewActions: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 15,
    gap: 10,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#F0F8FF',
  },
  shareButton: {
    backgroundColor: '#E8F5E8',
  },
  buttonDisabled: {
    backgroundColor: '#F5F5F5',
  },
  previewButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  shareButtonText: {
    color: '#4CAF50',
  },
  buttonTextDisabled: {
    color: '#999',
  },
  captionContainer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  captionInput: {
    fontSize: 16,
    color: '#333',
    minHeight: 40,
    maxHeight: 100,
    textAlignVertical: 'top',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76,175,80,0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  infoNoteText: {
    color: '#4CAF50',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  sendButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'gold',
    flex: 1,
    borderRadius: 12,
  },
  sendButtonText: {
    marginRight: 5,
    textAlign: 'center',
    color: 'black',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default DocumentPreview;
