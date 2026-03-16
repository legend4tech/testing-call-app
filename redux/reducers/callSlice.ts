import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ParticipantProfile {
  user_id: string;
  name?: string;
  full_name?: string;
  profile_image_url?: string;
  store_id?: string; // Store ID when participant is a vendor
}

interface CallState {
  channel_id: string | null;
  token: string | null;
  call_type: 'audio' | 'video' | null;
  callee_id: string | null;
  callee_ids: string[]; 
  participants: string[];
  call_ui_type?: 'store' | 'keyword'; // UI variant for IncomingCall screen
  store_id: string | null; // Store ID for store calls (from IncomingCall or call initiation)
  otherParticipant: ParticipantProfile | null; // Other participant in the call (not current user)
  displayParticipantName: string; // Display name for the other participant (reusable across app)
  originalCalleeInfo: ParticipantProfile | null; // Original callee info from call_started (store info for store calls, preserved for call logs)
  callStatus: 'ringing' | 'answered' | null; // Track call status: ringing (before answer) or answered (after answer)
}

const initialState: CallState = {
  channel_id: null,
  token: null,
  call_type: null,
  callee_id: null,
  callee_ids: [],
  participants:[],
  call_ui_type: undefined, // Initialize as undefined
  store_id: null, // Initialize as null
  otherParticipant: null,
  displayParticipantName: '',
  originalCalleeInfo: null, // Store original callee info from call_started
  callStatus: null, // Initialize as null (no active call)
};

const callSlice = createSlice({
  name: 'call',
  initialState,
  reducers: {
    setCallData: (state, action: PayloadAction<Partial<CallState>>) => {
      return { ...state, ...action.payload };
    },
    clearCallData: () => initialState,
  },
});

export const { setCallData, clearCallData } = callSlice.actions;
export default callSlice.reducer;