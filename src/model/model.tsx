import { Double } from 'react-native/Libraries/Types/CodegenTypes';

/* GoogleAddressAutoCompletePayload Start */
export interface GoogleAddressAutoCompletePayload {
  predictions: Predictions[];
}

export interface Predictions {
  description?: string;
  matched_substrings?: [{ [key: string]: any }];
  place_id?: string;
  reference?: string;
  structured_formatting?: { [key: string]: any };
  terms?: [{ [key: string]: any }];
  types?: string[];
}
/* GoogleAddressAutoCompletePayload End */

/* GEOCodePayload Start */
export interface GEOCodePayload {
  html_attributions: unknown[];
  result: GEOCodeResult;
  status: string;
}

export interface GEOCodeResult {
  mainText: string | undefined;
  address_components: [{ [key: string]: any }];
  adr_address: string;
  formatted_address: string;
  geometry: GeoMetry;
  icon: string;
  icon_background_color: string;
  icon_mask_base_uri: string;
  name: string;
  photos: [{ [key: string]: any }];
  place_id: string;
  reference: string;
  types: string[];
  url: string;
  utc_offset: number;
  vicinity: string;
}

export interface GeoMetry {
  location: CommonGeoMetry;
  viewport: ViewPort;
}

interface ViewPort {
  northeast: CommonGeoMetry;
  southwest: CommonGeoMetry;
}

export interface CommonGeoMetry {
  lat: number;
  lng: number;
}
/* GEOCodePayload End */

/* CommonRequestPayload Start */
export interface CommonRequestPayload {
  origins: CommonGeoMetry;
  destination: CommonGeoMetry;
}
/* CommonRequestPayload End */

/* DistanceAndDurationResponsePayload Start */
export interface DistanceAndDurationResponsePayload {
  destination_addresses: string[];
  origin_addresses: string[];
  rows: Rows[];
  status: string;
}

export interface Rows {
  elements: Elements[];
}

interface Elements {
  distance: ElementCommonType;
  duration: ElementCommonType;
}

interface ElementCommonType {
  text: string;
  value: number;
}
/* DistanceAndDurationResponsePayload End */

/* DirectionResponsePayload Start */
export interface DirectionResponsePayload {
  geocoded_waypoints: GeoCodedWayPoint[];
  routes: Routes[];
  status: string;
}

interface GeoCodedWayPoint {
  geocoder_status: string;
  place_id: string;
  types: string[];
}

interface Routes {
  overview_polyline: { points: string };
}
/* DirectionResponsePayload End */

/* TrackStream Model Start */
export interface TrackStreamModel {
  id: string;
  ride_no: string;
  device_id: string;
  latitude: string | number;
  longitude: string | number;
  created_at?: { nanos: number; seconds: number };
}
/* TrackStream Model End */
export interface Screens {
  key: number;
  Name: string;
  ScreenName: string;
}

export interface RideType {
  MemberID: string;
  Details: {
    Distance: string;
    Time: string;
    isLater: boolean;
    Schedule: { Time: string; Date: string };
  };
  Location: {
    From: { Longitude: string; Latitude: string; Address: string };
    To: { Longitude: string; Latitude: string; Address: string };
    CurrentLocation: { Longitude: string; Latitude: string; Address: string };
  };
}

export interface ReasonsType {
  CancelID: string;
  CancelReasons: string;
}

export interface cancelType {
  MemberDetails: {
    MemberID: string;
    RideID: string;
  };
  CancelDetails: {
    CancelID: string;
    CancelReson: string;
    DateTime: string;
  };
}

// {
//   "RideID":"123",
//   "MemberID":"BM 15125",
//   "DriverRatings":{
//     "DriverID":"123",
//     "Rate":1.5,
//     "Comment":"gggg"
//   }
// }

export interface RateRideType {
  MemberID: string;
  RideID: string;
  DriverRatings: { DriverID: string; Rate: number; Comment: string };
}

export interface BookingState {
  IsLater: boolean;
  ScheduleDate: string;
  ScheduleTime: string;
  RideID: string | null;
  FromLongitude: string;
  FromLatitude: string;
  FromAddress: string;
  Insert_Date: string;
  RideStatus: string;
  Distance: string;
  Duration: string;
  ToLongitude: string;
  ToLatitude: string;
  ToAddress: string;
  directions?: any[];
  CancelID: string;
  CancelReson: string;
  CancelDateTime: string;
  DriverName: string;
  DriverID: string;
  DriverRating: string;
  DriverImg: string;
  VehicleNumber: string;
  VehicleType: string;
  DriverContact: string;
  // Add loading state for directions
  isLoadingDirections?: boolean;
}

export interface RocketGameWinings {
  MemberID: string;
  Time: string;
  Odd: number;
  Bet: number;
  Bid: number;
  Winings: number;
}

export interface LuckyPicGameWinnings {
  strMID: string;
  f_pick: string;
  s_pick: string;
  t_pick: string;
  Total: string;
}

export interface LuckySpinGameWinnings {
  MID: string;
  WinAmount: Number;
  LocalDateTime: string;
}

export interface changePINType {
  strMID: string;
  strCurrentPIN: string;
  strChangePIN: string;
  strRetypePIN: string;
}

export interface changeEmailType {
  strMID: string;
  strPIN: string;
  strEMAIL: string;
}

export interface RedeemVoucherType {
  MID: string;
  Redeem_Type: string;
  VoucherAmt: number;
}

export interface UpdateGiftGoodWillType {
  MID: string;
  GG_Amount: number;
  IID: number;
}
export interface UpdateBirthdayGiftType {
  MID: string;
  BG_Amount: number;
}

export interface InsertMyBookingType {
  MID: string;
  Pkg_Start: string;
  Pkg_End: string;
}

export interface MyBookingsTypes {
  Pkg_End: string;
  Pkg_Start: string;
  Pkg_Status: string;
  InsertDate: string;
}

export interface RideEndType {
  MemberID: string;
  RideID: string;
}

export type MessageType = 'success' | 'error' | 'info' | 'confirmation';

export interface RedeemOtpType {
  strMID: string;
  FirstName: string;
  Email: string;
  Phone: string;
}

export interface SendSlipTypes {
  transaction_id: string;
  member_id: string;
  member_name: string;
  member_image: string;
  transaction_type: string;
  amount: string;
  datetime: string;
  email: string;
}

export interface Hosts {
  M_Name: string;
  M_Mobile: string;
  M_Language: string;
  Img_Url: string;
}
