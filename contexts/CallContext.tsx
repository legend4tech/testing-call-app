import { LiveKitAudioDebugger } from "@/components/ui/LiveKitAudioDebugger";
import LiveKitAudioLevelMonitor from "@/components/ui/LiveKitAudioLevelMonitor";
import { LiveKitMicrophoneController } from "@/components/ui/LiveKitMicrophoneController";
import { LiveKitRemoteTrackSubscriber } from "@/components/ui/LiveKitRemoteTrackSubscriber";
import { LIVEKIT_SERVER_URL } from "@/config/livekit";
import { AudioSession, LiveKitRoom } from "@livekit/react-native";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

export type CallRole = "caller" | "callee";
export type CallDirection = "outgoing" | "incoming";

interface CallMetadata {
	channelId: string;
	token: string;
	role?: CallRole;
	direction?: CallDirection;
	callType?: "audio" | "video";
	callerId?: string;
	calleeId?: string;
}

interface CallContextType {
	callActive: boolean;
	roomToken: string;
	roomId: string;
	callMetadata: CallMetadata | null;
	startCall: (token: string, channelId: string, metadata?: Partial<CallMetadata>) => void;
	endCall: () => void;
	isConnecting: boolean;
	microphoneMuted: boolean;
	setMicrophoneMuted: (muted: boolean) => void;
	audioLevel: number; // Audio level from microphone (0-1)
	isSpeaking: boolean; // Whether user is currently speaking
	callDuration: number; // Duration in seconds
	isConnected: boolean; // True when LiveKit room is connected
	setCallStartTime: (timestamp: number | null) => void; // Set server timestamp for call start
}

const CallContext = createContext<CallContextType>({
	callActive: false,
	roomToken: "",
	roomId: "",
	callMetadata: null,
	startCall: () => {},
	endCall: () => {},
	isConnecting: false,
	microphoneMuted: false,
	setMicrophoneMuted: () => {},
	audioLevel: 0,
	isSpeaking: false,
	callDuration: 0,
	isConnected: false,
	setCallStartTime: () => {},
});

export const useCall = () => useContext(CallContext);

interface CallProviderProps {
	children: React.ReactNode;
}

export const CallProvider = ({ children }: CallProviderProps) => {
	const [callActive, setCallActive] = useState(false);
	const [roomToken, setRoomToken] = useState("");
	const [roomId, setRoomId] = useState("");
	const [callMetadata, setCallMetadata] = useState<CallMetadata | null>(null);
	const [isConnecting, setIsConnecting] = useState(false);
	const [microphoneMuted, setMicrophoneMuted] = useState(false);
	const [audioLevel, setAudioLevel] = useState(0);
	const [isSpeaking, setIsSpeaking] = useState(false);
	const [callDuration, setCallDuration] = useState(0);
	const [isConnected, setIsConnected] = useState(false);
	const [serverCallStartTime, setServerCallStartTime] = useState<number | null>(null); // Server timestamp in milliseconds
	const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

	/**
	 * Start a LiveKit call
	 * @param token - LiveKit room token from server
	 * @param channelId - Channel/room ID
	 * @param metadata - Optional call metadata (role, direction, callType, etc.)
	 */
	const startCall = (token: string, channelId: string, metadata?: Partial<CallMetadata>) => {
		// Prevent duplicate calls to the same room
		if (callActive && roomId === channelId && roomToken === token) {
			// console.log("⚠️ Already connected to this call room. Skipping...");
			return;
		}

		console.log("📞 Starting LiveKit call:", { channelId, hasToken: !!token });

		setRoomToken(token);
		setRoomId(channelId);
		setIsConnecting(true);

		if (metadata) {
			setCallMetadata({
				channelId,
				token,
				...metadata,
			});
		} else {
			setCallMetadata({
				channelId,
				token,
			});
		}

		setCallActive(true);
	};

	/**
	 * End the current call and cleanup
	 */
	const endCall = () => {
		console.log("📴 Ending LiveKit call");
		setCallActive(false);
		setIsConnecting(false);
		setIsConnected(false);
		setRoomToken("");
		setRoomId("");
		setCallMetadata(null);
		setMicrophoneMuted(false); // Reset microphone state

		// Clear timer
		if (timerIntervalRef.current) {
			clearInterval(timerIntervalRef.current);
			timerIntervalRef.current = null;
		}

		// Reset call duration tracking
		setServerCallStartTime(null);
		setCallDuration(0);
	};

	/**
	 * Set server timestamp for call start (called when server sends call accepted/started event)
	 * @param timestamp - Server timestamp in milliseconds (Unix timestamp)
	 */
	const setCallStartTime = (timestamp: number | null) => {
		if (timestamp) {
			setServerCallStartTime(timestamp);
			console.log("⏰ Server call start time set:", new Date(timestamp).toISOString());
		} else {
			setServerCallStartTime(null);
			setCallDuration(0);
		}
	};

	// Manage audio session lifecycle
	useEffect(() => {
		if (callActive) {
			// console.log('🎤 Starting audio session');
			AudioSession.startAudioSession();
		} else {
			// console.log('🔇 Stopping audio session');
			AudioSession.stopAudioSession();
		}
	}, [callActive]);

	// CRITICAL: Keep call active when app goes to background
	// This ensures audio continues working when user switches to another app
	useEffect(() => {
		if (!callActive) return;

		const handleAppStateChange = async (nextAppState: AppStateStatus) => {
			console.log('📱 App state changed during call:', nextAppState);
			
			if (nextAppState === 'background' || nextAppState === 'inactive') {
				console.log('🔄 App going to background - keeping call active');
				
				// Ensure AudioSession stays active in background
				try {
					await AudioSession.startAudioSession();
					console.log('✅ AudioSession kept active in background');
				} catch (error) {
					console.error('❌ Error keeping AudioSession active:', error);
				}

				// Ensure InCallManager keeps audio active
				try {
					const InCallManager = require('react-native-incall-manager').default;
					if (InCallManager) {
						// Keep InCallManager running in background
						InCallManager.setKeepScreenOn(false); // Allow screen to turn off
						console.log('✅ InCallManager configured for background');
					}
				} catch (error) {
					console.warn('⚠️ Could not configure InCallManager for background:', error);
				}
			} else if (nextAppState === 'active') {
				console.log('🔄 App returning to foreground - call should still be active');
				
				// Re-ensure AudioSession is active
				try {
					await AudioSession.startAudioSession();
					console.log('✅ AudioSession reactivated in foreground');
				} catch (error) {
					console.error('❌ Error reactivating AudioSession:', error);
				}

				// Re-enable screen keep-on
				try {
					const InCallManager = require('react-native-incall-manager').default;
					if (InCallManager) {
						InCallManager.setKeepScreenOn(true);
						console.log('✅ InCallManager screen keep-on re-enabled');
					}
				} catch (error) {
					console.warn('⚠️ Could not re-enable InCallManager screen keep-on:', error);
				}
			}
		};

		const subscription = AppState.addEventListener('change', handleAppStateChange);
		
		return () => {
			subscription.remove();
		};
	}, [callActive]);

	// Track call duration using server timestamp
	useEffect(() => {
		// Clear any existing timer
		if (timerIntervalRef.current) {
			clearInterval(timerIntervalRef.current);
			timerIntervalRef.current = null;
		}

		// Start timer when we have server start time and call is connected
		if (serverCallStartTime && isConnected) {
			const updateDuration = () => {
				// Calculate duration from server timestamp (more accurate)
				const now = Date.now(); // Current time in milliseconds
				const elapsed = Math.floor((now - serverCallStartTime) / 1000); // Convert to seconds
				setCallDuration(elapsed);
			};

			// Update immediately
			updateDuration();

			// Then update every second
			timerIntervalRef.current = setInterval(updateDuration, 1000);
		} else {
			// Reset duration when not connected
			setCallDuration(0);
		}

		return () => {
			if (timerIntervalRef.current) {
				clearInterval(timerIntervalRef.current);
				timerIntervalRef.current = null;
			}
		};
	}, [serverCallStartTime, isConnected]);

	return (
		<CallContext.Provider
			value={{
				callActive,
				roomToken,
				roomId,
				callMetadata,
				startCall,
				endCall,
				isConnecting,
				microphoneMuted,
				setMicrophoneMuted,
				audioLevel,
				isSpeaking,
				callDuration,
				isConnected,
				setCallStartTime,
			}}>
			{children}
			{callActive && roomToken && (
				<LiveKitRoom
					serverUrl={LIVEKIT_SERVER_URL}
					token={roomToken}
					connect={true}
					audio={true}
					video={false}
					connectOptions={{
						autoSubscribe: true,
					}}
					onConnected={
						(() => {
							console.log("✅ LiveKit connected successfully");

							setIsConnecting(false);
							setIsConnected(true);

							// Use server timestamp if available, otherwise use current time
							// The server timestamp should be set via setCallStartTime before connection
							// If not set, use current time as fallback
							if (!serverCallStartTime) {
								const currentTime = Date.now();
								setServerCallStartTime(currentTime);
								console.log("⏰ Using client timestamp as fallback:", new Date(currentTime).toISOString());
							} else {
								console.log("⏰ Using server timestamp:", new Date(serverCallStartTime).toISOString());
							}
						}) as () => void
					}
					onDisconnected={() => {
						console.log("🔌 LiveKit disconnected");
						setIsConnected(false);

						// Clear timer
						if (timerIntervalRef.current) {
							clearInterval(timerIntervalRef.current);
							timerIntervalRef.current = null;
						}

						// Log final duration
						if (serverCallStartTime) {
							const finalDuration = Math.floor((Date.now() - serverCallStartTime) / 1000);
							console.log("📊 Final call duration:", finalDuration, "seconds");
						}

						// Reset server start time
						setServerCallStartTime(null);
						setCallDuration(0);

						endCall();
					}}
					onError={(error) => {
						console.error("❌ LiveKit error:", error);
						setIsConnecting(false);
					}}>
					{/* Microphone controller - must be inside LiveKitRoom to use hooks */}
					<LiveKitMicrophoneController
						isMuted={microphoneMuted}
						enableOnMount={true}
						onMicrophoneStateChanged={(muted) => {
							console.log("🎤 Microphone state changed in LiveKit:", muted);
							setMicrophoneMuted(muted);
						}}
					/>
					{/* Audio debugger - comprehensive logging for audio issues */}
					<LiveKitAudioDebugger />
					{/* Remote track subscriber - ensures remote tracks are subscribed */}
					<LiveKitRemoteTrackSubscriber />
					{/* Audio level monitor - updates context without rendering UI */}
					<LiveKitAudioLevelMonitor
						onAudioLevelChange={(level, speaking) => {
							setAudioLevel(level);
							setIsSpeaking(speaking);
						}}
					/>
				</LiveKitRoom>
			)}
		</CallContext.Provider>
	);
};
