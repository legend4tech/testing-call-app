export type CallType = 'audio' | 'video';
export type CallStatus = 'accepted' | 'declined' | 'ended';

export interface StartCallPayload {
  type: 'start_call';
  caller_id: string;
  callee_id: string;
  call_type: CallType;
}

export interface IncomingCallPayload {
  IncomingCall: {
    caller_id: string;
    call_type: CallType;
    channel_id: string;
    token: string;
  };
}

export interface CallStartedPayload {
    channel_id: string;
    token: string;
}

export interface UpdateCallStatusPayload {
  type: 'update_call_status';
  channel_id: string;
  status: CallStatus;
}

export interface CallStatusUpdatedPayload {
  CallStatusUpdated: {
    channel_id: string;
    status: CallStatus;
  };
}

export interface StartGroupCallPayload {
  type: 'start_call';
  caller_id: string;
  callee_ids: string[]; 
  call_type: CallType;
}