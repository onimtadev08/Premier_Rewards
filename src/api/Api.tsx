import { Domain } from '../data/data';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  changeEmailType,
  changePINType,
  RedeemVoucherType,
  UpdateGiftGoodWillType,
  UpdateBirthdayGiftType,
  InsertMyBookingType,
  RedeemOtpType,
  SendSlipTypes,
} from '../model/model';
import { FMChandle } from '../handler/FMCTokenHandler';

// Centralized API endpoints
const endpoints = {
  getOtp: '/api/Ballys/GetOTP',
  validateOTP: '/api/Ballys/ValidateOTP',
  resendOTP: '/api/Ballys/ResendOTP',
  firstTimeSignIn: '/api/Ballys/PlayerAccountSave',
  home: '/api/Ballys/Home',

  getEvents: '/api/Ballys/GetEvents',
  notificationMessage: '/api/Ballys/MemberMessage',
  getTransactionHistory: '/api/Ballys/getTransactionHistory',
  getHost: '/api/Ballys/Contact',
  getSinglePageDetails: '/api/Ballys/get_single_page_details',
  whereToRedeem: '/api/Ballys/ShoppingCreditLocation',
  upgradeDowngradeMessage: '/api/Ballys/UpgradeDowngradeMessage',
  fetchGiftAndGoodWill: '/api/Ballys/MyOffers',
  myCard: '/api/Ballys/MyCard',
  myBooking: '/api/Ballys/MyBooking',
  changePIN: '/api/Ballys/ChangePIN',
  changeEmail: '/api/Ballys/ChangeEmail',
  GetEmailValidateData: '/api/Ballys/GetEmailValidateData',
  Verificationmail: '/api/Ballys/Verificationmail',
  ValidateEmailOTP: '/api/Ballys/ValidateEmailOTP',
  RocketGameSetWinnings: 'api/Ballys/SetWinings',
  PlayerStatusUrl: '/api/Ballys/PlayerStatus',
  WalletUrl: '/api/Ballys/Wallet',
  RedeemVoucherRequestUrl: '/api/voucher/RedeemVoucherRequest',
  UpdateGiftGoodWillUrl: '/api/Ballys/UpdateGiftGoodWill',
  UpdateBirthdayGiftUrl: '/api/Ballys/UpdateBirthdayGift',
  InsertMyBookingUrl: '/api/Ballys/InsertMyBooking',
  CheckMyBookingUrl: '/api/Ballys/CheckMyBooking',
  sentOtpUrl: '/api/Ballys/SendOTP',
  sendSlipUrl: '/api/transaction-slip',
  versionCheckUrl: '/api/Ballys/ApiVersion',
  InrPackageUrl: '/api/Ballys/GetWinningsJsonInr',
  UsdPackageUrl: '/api/Ballys/GetWinningsJsonUsd',
  TeenPattiPackageUrl: '/api/Ballys/GetWinningsJsonTeenPatti',
};

// Helper to get full URL
const apiUrl = (key: keyof typeof endpoints, suffix = '') =>
  Domain + endpoints[key] + suffix;

// Helper to get Bearer token header
async function getAuthHeaders() {
  const Token = await AsyncStorage.getItem('Token');
  console.log('Token:', Token);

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

// Helper for GET requests
async function getRequest<T = any>(url: string): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(url, {
    method: 'GET',
    headers,
    redirect: 'follow',
  });
  if (!response.ok) {
    throw new Error('Server Connection error');
  }
  return response.json();
}

// get otp
export async function getOtp(PlayerID: string, ClientID: string) {
  return postRequest(apiUrl('getOtp'), {
    strMID: PlayerID,
    strClientID: ClientID,
  });
}

// sign in temp and original
export async function TempLogin(PlayerID: string, PIN: string, Method: string) {
  const method = Method === 'TEMP' ? 'FirstTimeSignIn' : 'SignIn';
  const url = Domain + '/api/Ballys/' + method;

  console.log(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      strMID: PlayerID,
      strPIN: PIN,
      strToken: '',
    }),
    redirect: 'follow',
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      strMID: PlayerID,
      strPIN: PIN,
      strToken: '',
    }),
    redirect: 'follow',
  });

  console.log(response);

  if (!response.ok) {
    throw new Error('Server Connection error');
  }
  // await FMChandle(PlayerID);
  return response.json();
}

export async function ValidateOTP(PlayerID: string, OTP: string) {
  return postRequest(apiUrl('validateOTP'), {
    strMID: PlayerID,
    strOTP: OTP,
  });
}

export async function ResendOTP(PlayerID: string) {
  return postRequest(apiUrl('resendOTP'), {
    strMID: PlayerID,
  });
}

// PlayerAccountSave
export async function FirstTimeSignIn(
  fname: string,
  lname: string,
  arg2: string,
  email: string,
  PlayerID: string,
  PIN: string,
  Image: string,
) {
  // Note: DOB and Passport fields seem swapped, check if this is intentional
  return postRequest(apiUrl('firstTimeSignIn'), {
    FirstName: fname,
    LastName: lname,
    Phone: arg2,
    Email: email,
    DOB: PIN,
    Passport: PlayerID,
    strPlayerID: '',
    Image: Image,
  });
}

export async function Home(MID: string) {
  return postRequest(apiUrl('home'), { strMID: MID });
}

export async function getNotification(MID: string) {
  return postRequest(apiUrl('notificationMessage'), { strMID: MID });
}

export async function GetEvents() {
  return getRequest(apiUrl('getEvents'));
}

export async function PlayerStatus(MID: string) {
  return postRequest(apiUrl('PlayerStatusUrl'), {
    strMID: MID,
    strToken: '',
  });
}

export async function getTransactionHistory(MID: string) {
  return postRequest(apiUrl('getTransactionHistory'), { strMID: MID });
}

export async function getHostApi() {
  return getRequest(apiUrl('getHost'));
}

export async function getSinglePageDetailsApi(Page: string) {
  return getRequest(apiUrl('getSinglePageDetails', '/' + Page));
}

export async function getWhereToRedeem(MID: string) {
  const Token = await AsyncStorage.getItem('Token');
  return postRequest(apiUrl('whereToRedeem'), {
    strMID: MID,
    strToken: Token,
  });
}

export async function fetchUpgradeDowngradeMessage(MID: string) {
  return postRequest(apiUrl('upgradeDowngradeMessage'), { strMID: MID });
}

export async function fetchGiftAndGoodWill(MID: string) {
  return postRequest(apiUrl('fetchGiftAndGoodWill'), { MID });
}

export async function fetchMyCard(MID: string) {
  return postRequest(apiUrl('myCard'), { MID });
}

export async function fetchMyBooking(MID: string) {
  return postRequest(apiUrl('myBooking'), { MID });
}

export async function changePIN(data: changePINType) {
  return postRequest(apiUrl('changePIN'), data);
}

export async function changeEmail(data: changeEmailType) {
  return postRequest(apiUrl('changeEmail'), data);
}

export async function GetEmailValidateData() {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('GetEmailValidateData'), { strMID: MID });
}

export async function sendEmailOtp(email: string, Name: string) {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('Verificationmail'), {
    Email: email,
    Name: Name,
    PlayerID: MID,
  });
}

export async function ValidateEmailOTP(otp: string) {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('ValidateEmailOTP'), {
    strMID: MID,
    strOTP: otp,
  });
}

export async function getPlayerStatus() {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('PlayerStatusUrl'), {
    strMID: MID,
    strToken: '',
  });
}

export async function getWallet() {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('WalletUrl'), {
    strMID: MID,
  });
}

export async function RedeemVoucherRequest(data: RedeemVoucherType) {
  return postRequest(apiUrl('RedeemVoucherRequestUrl'), data);
}

export async function getUpdateGiftGoodWill(data: UpdateGiftGoodWillType) {
  return postRequest(apiUrl('UpdateGiftGoodWillUrl'), data);
}
export async function getUpdateBirthdayGift(data: UpdateBirthdayGiftType) {
  return postRequest(apiUrl('UpdateBirthdayGiftUrl'), data);
}

export async function InsertMyBooking(data: InsertMyBookingType) {
  return postRequest(apiUrl('InsertMyBookingUrl'), data);
}

export async function CheckMyBooking() {
  const MID = await AsyncStorage.getItem('MID');
  return postRequest(apiUrl('CheckMyBookingUrl'), { MID: MID });
}
export async function RedeemValidateOtp(data: RedeemOtpType) {
  // const Token = await AsyncStorage.getItem('Token');
  return postRequest(apiUrl('sentOtpUrl'), data);
}
export async function SendEmailSlip(data: SendSlipTypes) {
  return postRequest('http://154.26.135.221:8596/api/transaction-slip', data);
}
export async function VersionChecker(Iid: number, Version: string) {
  return postRequest(apiUrl('versionCheckUrl'), { Iid: Iid, Version: Version });
}

export async function INRPackage() {
  return postRequest(apiUrl('InrPackageUrl'), {});
}

export async function USDPackage() {
  return postRequest(apiUrl('UsdPackageUrl'), {});
}
export async function TeenPattiPackage() {
  return postRequest(apiUrl('TeenPattiPackageUrl'), {});
}
