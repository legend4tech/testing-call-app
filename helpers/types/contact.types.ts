// Or using union types:
export type CallType = 0 | 1 | 2; // 0: voice, 1: video, 2: conference
export type CallDirection = 'incoming' | 'outgoing';
export type CallStatus = 'missed' | 'answered' | 'declined' | 'busy';
export type EndResult = 'Payment confirmed' | 'No answer' | 'Call completed' | 'User busy';

export type CallLogData ={
  id: number | string;
  image_url?: string;
  logo_image_url?: string;
  name: string;
  callType: number|string; // 0 might represent voice call, 1 video call, etc.
  callDirection: string;
  isFavorite: boolean;
  callStatus: string;
  times: number|string; // Number of call attempts or duration
  endResult: string; // Result description like 'Payment confirmed', 'No answer', etc.
}