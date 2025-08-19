import AsyncStorage from '@react-native-async-storage/async-storage';
import {Domain} from '../../../data/data';
import {
  RideType,
  cancelType,
  RateRideType,
  RideEndType,
} from '../../../model/model';

const RideRequestUrl = Domain + '/api/Ballys/RideRequest';
const RideDetailsUrl = Domain + '/api/Ballys/RideDetails';
const CancelReasonsUrl = Domain + '/api/Ballys/CancelReasons';
const getMemberRidesUrl = Domain + '/api/Ballys/GetMemberRides';
const cancelRideurl = Domain + '/api/Ballys/cancelRide';
const rateDriverUrl = Domain + '/api/Ballys/RateDriver';
const RideEndUrl = Domain + '/api/Ballys/RideEnd';

// Simple in-memory cache for token (optional, improves AsyncStorage performance)
let cachedToken: string | null = null;
let cachedMID: string | null = null;

async function getToken() {
  if (cachedToken === null) {
    cachedToken = await AsyncStorage.getItem('Token');
  }
  return cachedToken;
}

async function getMID() {
  if (cachedMID === null) {
    cachedMID = await AsyncStorage.getItem('MID');
  }
  return cachedMID;
}

function getHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + token,
  };
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    throw new Error('Server Connection error');
  }
  return response.json();
}

export async function rideRequest(Ride: RideType): Promise<any> {
  const token = await getToken();
  const response = await fetch(RideRequestUrl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify(Ride),
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function rideDetails(RideID: string): Promise<any> {
  const token = await getToken();
  const MID = await getMID();
  const response = await fetch(RideDetailsUrl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify({MemberID: MID, RideID}),
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function fetchCancelReasons(): Promise<any> {
  const response = await fetch(CancelReasonsUrl, {
    method: 'GET',
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function fetchRides(MemberID: string): Promise<any> {
  const token = await getToken();
  const response = await fetch(getMemberRidesUrl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify({MemberID}),
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function cancelRide(values: cancelType): Promise<any> {
  const token = await getToken();
  const response = await fetch(cancelRideurl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify(values),
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function rateDriver(values: RateRideType): Promise<any> {
  const token = await getToken();
  const response = await fetch(rateDriverUrl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify(values),
    redirect: 'follow',
  });
  return handleResponse(response);
}

export async function endRide(values: RideEndType): Promise<any> {
  const token = await getToken();
  const response = await fetch(RideEndUrl, {
    method: 'POST',
    headers: getHeaders(token ?? ''),
    body: JSON.stringify(values),
    redirect: 'follow',
  });
  return handleResponse(response);
}
