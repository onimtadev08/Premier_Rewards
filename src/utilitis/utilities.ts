import {PermissionsAndroid, Platform} from 'react-native';
import Permissions, {PERMISSIONS} from 'react-native-permissions';

export const myApiKey = 'AIzaSyA_9NW0NdtyARUJppqs7n4Ijv2LoZN28BQ';
// Location Permission Functions
export const LocationPermissionStatus = async () => {
  if (Platform.OS === 'ios') {
    const response = await Permissions.checkMultiple([
      PERMISSIONS.IOS.LOCATION_ALWAYS,
      PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    ]);
    if (
      response['ios.permission.LOCATION_ALWAYS'] === 'blocked' ||
      response['ios.permission.LOCATION_WHEN_IN_USE'] === 'blocked' ||
      response['ios.permission.LOCATION_ALWAYS'] === 'denied' ||
      response['ios.permission.LOCATION_WHEN_IN_USE'] === 'denied'
    ) {
      const permission = await LocationRequestPermission();
      return permission;
    }
    return 'granted';
  } else {
    const response = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
    console.log('Location permission response:', response);

    if (response.toString() !== PermissionsAndroid.RESULTS.GRANTED) {
      const permission = await LocationRequestPermission();
      return permission;
    }
    return response;
  }
};

const LocationRequestPermission = async () => {
  if (Platform.OS === 'ios') {
    const response = await Permissions.requestMultiple([
      PERMISSIONS.IOS.LOCATION_ALWAYS,
      PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    ]);
    return (
      response['ios.permission.LOCATION_ALWAYS'] ||
      response['ios.permission.LOCATION_WHEN_IN_USE']
    );
  } else {
    const response = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
    console.log('Location permission request response:', response);
    return response;
  }
};

// Camera and Photo Library Permission Functions
export const CameraPermissionStatus = async () => {
  if (Platform.OS === 'ios') {
    const response = await Permissions.checkMultiple([
      PERMISSIONS.IOS.CAMERA,
      PERMISSIONS.IOS.PHOTO_LIBRARY,
    ]);
    if (
      response['ios.permission.CAMERA'] === 'blocked' ||
      response['ios.permission.PHOTO_LIBRARY'] === 'blocked' ||
      response['ios.permission.CAMERA'] === 'denied' ||
      response['ios.permission.PHOTO_LIBRARY'] === 'denied'
    ) {
      const permission = await CameraRequestPermission();
      return permission;
    }
    return 'granted';
  } else {
    const response = await Permissions.check(PERMISSIONS.ANDROID.CAMERA);
    if (response === 'denied' || response === 'blocked') {
      const permission = await CameraRequestPermission();
      return permission;
    }
    return response;
  }
};

const CameraRequestPermission = async () => {
  if (Platform.OS === 'ios') {
    const response = await Permissions.requestMultiple([
      PERMISSIONS.IOS.CAMERA,
      PERMISSIONS.IOS.PHOTO_LIBRARY,
    ]);
    return (
      response['ios.permission.CAMERA'] ||
      response['ios.permission.PHOTO_LIBRARY']
    );
  } else {
    const response = await Permissions.request(PERMISSIONS.ANDROID.CAMERA);
    return response;
  }
};

// Storage Permission Functions (for your PDF saving functionality)
export const StoragePermissionStatus = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission Required',
          message: 'This app needs access to storage to save PDF files',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Storage permission error:', err);
      return false;
    }
  }
  return true; // iOS doesn't need explicit storage permission for Documents directory
};

// Generic Permission Request Function
export const requestPermission = async (
  permissionType: 'camera' | 'location' | 'storage',
) => {
  switch (permissionType) {
    case 'camera':
      return await CameraPermissionStatus();
    case 'location':
      return await LocationPermissionStatus();
    case 'storage':
      return await StoragePermissionStatus();
    default:
      return false;
  }
};

// Utility Functions
export async function getBase64ImageFromUrl(imageUrl: string) {
  try {
    const res = await fetch(imageUrl);
    const blob = await res.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener(
        'load',
        function () {
          resolve(reader.result);
        },
        false,
      );

      reader.onerror = () => {
        return reject(null);
      };
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw error;
  }
}

export function ThousandSeparator(value: string | number) {
  if (value !== undefined && value !== null) {
    const number = parseFloat(value.toString().replace(/,/g, '')); // Remove existing commas
    if (isNaN(number)) return '';
    return new Intl.NumberFormat().format(number);
  } else {
    return '';
  }
}

export const calculateHeading = (
  cord1: {latitude: number; longitude: number},
  cord2: {latitude: number; longitude: number},
) => {
  if (cord2) {
    const {latitude: lat1, longitude: lng1} = cord1;
    const {latitude: lat2, longitude: lng2} = cord2;
    const y = Math.sin(lng2 - lng1) * Math.cos(lat2);
    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng2 - lng1);
    const θ = Math.atan2(y, x);
    const brng = ((θ * 180) / Math.PI + 360) % 360;
    return brng;
  }
  return 0;
};

// Permission Types for better type safety
export type PermissionResult =
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unavailable'
  | 'limited';
export type PermissionType = 'camera' | 'location' | 'storage';

export const getHostChatId = (hostMobile: string): string => {
  return `host_${hostMobile.replace(' ', '').split('/')[0]}`;
};
