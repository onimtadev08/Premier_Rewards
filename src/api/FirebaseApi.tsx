import {Domain} from '../data/data';
import AsyncStorage from '@react-native-async-storage/async-storage';

const endpoints = {
  InsertFcmToken: '/api/Ballys/InsertFcmToken',
  InsertChatFMCToken: '/api/users/sync',
  sendMessage: '/api/chat/send-message-with-notification',
};
const FMCDomain = 'https://ballysnotifications.onimtaitsl.com';
const apiUrl = (key: keyof typeof endpoints, suffix = '') =>
  Domain + endpoints[key] + suffix;

const FMCapiUrl = (key: keyof typeof endpoints, suffix = '') =>
  FMCDomain + endpoints[key] + suffix;
// Helper to get Bearer token header
async function getAuthHeaders() {
  const Token = await AsyncStorage.getItem('Token');
  return {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + Token,
  };
}

// Helper for POST requests
async function postRequest<T = any>(url: string, body: any): Promise<T> {
  const headers = await getAuthHeaders();
  console.log(`POST Request to ${url} with body:`, body);

  console.log(body);

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    redirect: 'follow',
  });

  console.log(response);

  if (!response.ok) {
    throw new Error('Server Connection error');
  }
  return response.json();
}

export async function SetFMCToken(MemberID: string, FcmToken: string) {
  return postRequest(apiUrl('InsertFcmToken'), {
    MemberID: MemberID,
    FcmToken: FcmToken,
  });
}

export async function SyncFMCToken(
  MemberID: string,
  MName: string,
  Email: string,
  FcmToken: string,
) {
  return postRequest(FMCapiUrl('InsertChatFMCToken'), {
    id: MName,
    name: MemberID,
    email: '',
    fcmToken: FcmToken,
  });
}
export async function SendMessage(
  MemberID: string,
  HostName: string,
  Message: string,
) {
  return postRequest(FMCapiUrl('sendMessage'), {
    senderFirstName: MemberID.replace(' ', ''),
    recipientFirstName: HostName,
    message: Message,
    title: Message,
    body: Message,
    chatId: '',
  });
}
