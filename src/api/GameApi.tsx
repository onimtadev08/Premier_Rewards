import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  RocketGameWinings,
  LuckyPicGameWinnings,
  LuckySpinGameWinnings,
} from '../model/model';

const DOMAIN = __DEV__
  ? 'https://api.ballyscolombo.com/'
  : 'https://api.ballyscolombo.com/';

const endpoints = {
  RocketGameSetWinnings: 'api/Ballys/SetWinings',
  LuckyPicGameWinnings: 'api/Ballys/InsertLuckyPick',
  LuckySpinings: 'api/Ballys/InsertSpinWin',
  getSpinChance: 'api/Ballys/GetRemainingSpinCount',
};

// Helper to get full URL with proper formatting
const apiUrl = (key: keyof typeof endpoints, suffix = '') => {
  const baseUrl = DOMAIN.endsWith('/') ? DOMAIN : DOMAIN + '/';
  return baseUrl + endpoints[key] + suffix;
};

// Helper to get Bearer token header
async function getAuthHeaders() {
  try {
    const Token = await AsyncStorage.getItem('Token');
    if (!Token) {
      throw new Error('No authentication token found');
    }
    return {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + Token,
    };
  } catch (error) {
    console.error('Error getting auth headers:', error);
    throw error;
  }
}

// Helper for POST requests with better error handling
async function postRequest<T = any>(
  url: string,
  body: any,
): Promise<{success: boolean; data?: T; error?: string}> {
  try {
    console.log('Making request to:', url);
    console.log('Request body:', JSON.stringify(body, null, 2));

    // Validate URL format
    if (!url.startsWith('https://') && !url.startsWith('http://')) {
      throw new Error('Invalid URL format: ' + url);
    }

    const headers = await getAuthHeaders();

    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      redirect: 'follow',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`Server error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('Response data:', result);

    return {
      success: result.success ? result.success : true,
      data: result,
    };
  } catch (error) {
    console.error('Network request failed:', error);

    return {
      success: false,
    };
  }
}

// Gaming API functions
export async function setRocketGameWinnings(values: RocketGameWinings) {
  return postRequest(apiUrl('RocketGameSetWinnings'), values);
}

export async function postLuckypicWinnings(values: LuckyPicGameWinnings) {
  return postRequest(apiUrl('LuckyPicGameWinnings'), values);
}

export async function postLuckySpinWinnings(values: LuckySpinGameWinnings) {
  return postRequest(apiUrl('LuckySpinings'), values);
}

export async function getLuckySpinChance() {
  const MemberID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('getSpinChance'), {MID: MemberID});
}
