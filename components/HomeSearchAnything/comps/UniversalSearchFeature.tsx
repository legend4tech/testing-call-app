/* eslint-disable react/display-name */
import { MicrophoneIcon } from "@/components/icons/Microphone";
import { SendIcon } from "@/components/icons/SendIcon";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { useFoodDetection } from "@/hooks/callHook/useFoodDetection";
import { useProductSearch } from "@/hooks/useProductSearch";
import { EvilIcons, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import AudioRecorderWave from "./AudioRecorder";
type VolumeListener = (volume: number) => void;
interface UniversalSearchFeatureProps {
	onSearch: (text: string) => void;
	value: string;
	pic: any;
	isRecording?: boolean;
	onPickImage?: () => void;
	hasPermission: any;
	error?: string | null;
	onStartRecording?: () => void;
	startRecording: any;
	stopRecording: any;
	checkPermissions: any;
	layoutBeforeRecording: any;
	setLayoutBeforeRecording: (value: any) => void;
	onStopRecording?: () => void;
	onVolumeChange?: (listener: VolumeListener) => void;
	removeVolumeListener?: () => void;
	previewImage?: () => void;
	onRemoveImage?: () => void;
	setCurrentVolume?: () => void;
	amplitude?: number;

	onClose?: () => void;
	onCancelRecording?: () => void;
	handleMicrophonePress?: () => void;
	onItemDetected?: (result: any) => void;
	onSearchTrigger?: (triggerFn: () => void) => void; // Changed to accept trigger function
}

const UniversalSearchFeature = forwardRef<TextInput, UniversalSearchFeatureProps>(
	(
		{
			onSearch,
			value,
			pic,
			previewImage,
			checkPermissions,
			stopRecording,
			onClose,
			hasPermission,
			error,
			layoutBeforeRecording,
			setLayoutBeforeRecording,
			onPickImage,
			onRemoveImage,
			onItemDetected,
			isRecording,
			startRecording,
			onStartRecording,
			onStopRecording,
			onVolumeChange,
			removeVolumeListener,
			onSearchTrigger,
		},
		ref
	) => {
		// const [currentVolume, setCurrentVolume] = useState(0);
		const textBeforeRecordingRef = useRef<string>("");
		const lastTranscribedTextRef = useRef<string>("");
		// const [layoutBeforeRecording, setLayoutBeforeRecording] = useState<'compact' | 'expanded' | null>(null);
		const [localImage, setLocalImage] = useState<any>(null);
		const [processedImage, setProcessedImage] = useState<any>(null);
		const [foodDescription, setFoodDescription] = useState<string>("");
		const [currentVolume, setCurrentVolume] = useState(0);

		// Animation values for microphone/send icon transition
		const micIconScale = useSharedValue(1);
		const micIconRotation = useSharedValue(0);
		const micIconOpacity = useSharedValue(1);
		const sendIconScale = useSharedValue(0);
		const sendIconRotation = useSharedValue(-90);
		const sendIconOpacity = useSharedValue(0);

		// Initialize food detection hook
		const { detectFood, loading: foodDetectionLoading, setImageError } = useFoodDetection();

		// Initialize product search hook
		const { searchProducts, loading: searchLoading, setError: setSearchError } = useProductSearch();

		// Initialize voice-to-text hook with better error handling
		// const {
		//   isRecording,
		//   startRecording,
		//   stopRecording,
		//   error,
		//   onVolumeChange,
		//   removeVolumeListener,
		//   hasPermission,
		//   checkPermissions
		// } = useVoiceToText({
		//   onTextChange: (text) => {
		//     if (text && text.trim() !== '' && text !== lastTranscribedTextRef.current) {
		//       lastTranscribedTextRef.current = text;
		//       const baseText = textBeforeRecordingRef.current.trim();

		//       if (baseText) {
		//         onSearch(`${baseText} ${text}`);
		//       } else {
		//         onSearch(text);
		//       }
		//     }
		//   },

		//   onRecordingStart: () => {
		//     try {
		//       textBeforeRecordingRef.current = value;
		//       lastTranscribedTextRef.current = '';
		//       const shouldUseExpandedLayout = value.length > 35 || pic;
		//       setLayoutBeforeRecording(shouldUseExpandedLayout ? 'expanded' : 'compact');
		//       console.log('Recording started');
		//     } catch (error) {
		//       console.error('Error in onRecordingStart:', error);
		//     }
		//   },
		//   onRecordingStop: () => {
		//     try {
		//       setLayoutBeforeRecording(null);
		//       setCurrentVolume(0);
		//       console.log('Recording stopped');
		//     } catch (error) {
		//       console.error('Error in onRecordingStop:', error);
		//     }
		//   },
		//   onError: (errorMessage) => {
		//     try {
		//       setLayoutBeforeRecording(null);
		//       setCurrentVolume(0);
		//       textBeforeRecordingRef.current = '';
		//       lastTranscribedTextRef.current = '';
		//       console.error('Voice recording error:', errorMessage);
		//       Alert.alert('Recording Error', errorMessage, [{ text: 'OK', style: 'default' }]);
		//     } catch (error) {
		//       console.error('Error in onError callback:', error);
		//     }
		//   },
		//   language: 'en-US',
		//   silenceTimeout: 5000,
		//   maxRecordingTime: 30000,
		// }) || {};

		// Handle food detection when image changes
		useEffect(() => {
			const handleFoodDetection = async () => {
				if (pic && pic.uri) {
					// Set local image immediately
					setLocalImage(pic);
					setProcessedImage(null);

					try {
						const result = await detectFood(pic.uri);

						if (result) {
							setProcessedImage({ uri: result.image_url });
							// Store food description for later use in search
							setFoodDescription(result.food_description);
							onItemDetected?.(result);
						}
					} catch (error) {
						setImageError("Unable to process image!");
					}
				} else {
					setLocalImage(null);
					setProcessedImage(null);
					setFoodDescription(""); // Clear food description when image is removed
				}
			};

			handleFoodDetection();
		}, [pic]);

		// Function to trigger search with combined text
		const triggerProductSearch = async () => {
			try {
				// Gather all text sources
				const textFromInput = value.trim();
				const textFromImage = foodDescription.trim();

				// Combine texts
				let combinedQuery = "";
				if (textFromInput && textFromImage) {
					combinedQuery = `${textFromInput} ${textFromImage}`;
				} else if (textFromInput) {
					combinedQuery = textFromInput;
				} else if (textFromImage) {
					combinedQuery = textFromImage;
				}

				if (!combinedQuery) {
					setImageError("Please enter search text or upload an image");
					return;
				}

				console.log("Combined search query:", combinedQuery);

				// Clear any previous search errors
				setSearchError?.(null);

				// Trigger the search
				const searchResults = await searchProducts(combinedQuery);

				if (searchResults) {
					// Handle search results (you can navigate or show results here)
					// If you need to pass results to parent, you can add another prop for that
				} else {
					setImageError("No products found for your search");
				}
			} catch (error) {
				console.error("Error triggering product search:", error);
				setImageError("Failed to search products");
			}
		};

		// Expose the trigger function to parent
		useEffect(() => {
			if (onSearchTrigger) {
				onSearchTrigger(triggerProductSearch);
			}
		}, [onSearchTrigger]);

		useEffect(() => {
			if (error) {
				Alert.alert("Voice Recording Error", error, [{ text: "OK", style: "default" }]);
			}
		}, [error]);

		// Handle volume changes with null checks
		useEffect(() => {
			if (onVolumeChange && typeof onVolumeChange === "function") {
				const volumeListener = (volume: number) => {
					if (__DEV__) {
						console.log("🔊 Volume update:", volume.toFixed(2));
					}
					setCurrentVolume(volume);
				};

				onVolumeChange(volumeListener);

				return () => {
					if (removeVolumeListener && typeof removeVolumeListener === "function") {
						removeVolumeListener();
					}
				};
			}
		}, [onVolumeChange, removeVolumeListener]);

		// Debug: Log when isRecording changes
		useEffect(() => {
			if (__DEV__) {
				console.log("📊 isRecording changed:", isRecording, "currentVolume:", currentVolume);
			}
		}, [isRecording, currentVolume]);

		// Animate icon transition when value changes
		useEffect(() => {
			const hasText = value.trim().length > 0 && !isRecording;

			if (hasText) {
				// Show send icon
				micIconScale.value = withSpring(0, { damping: 15, stiffness: 200 });
				micIconRotation.value = withSpring(90, { damping: 15, stiffness: 200 });
				micIconOpacity.value = withTiming(0, { duration: 200 });

				sendIconScale.value = withSpring(1, { damping: 15, stiffness: 200 });
				sendIconRotation.value = withSpring(0, { damping: 15, stiffness: 200 });
				sendIconOpacity.value = withTiming(1, { duration: 200 });
			} else {
				// Show microphone icon
				micIconScale.value = withSpring(1, { damping: 15, stiffness: 200 });
				micIconRotation.value = withSpring(0, { damping: 15, stiffness: 200 });
				micIconOpacity.value = withTiming(1, { duration: 200 });

				sendIconScale.value = withSpring(0, { damping: 15, stiffness: 200 });
				sendIconRotation.value = withSpring(-90, { damping: 15, stiffness: 200 });
				sendIconOpacity.value = withTiming(0, { duration: 200 });
			}
		}, [value, isRecording]);

		const micIconStyle = useAnimatedStyle(() => ({
			transform: [{ scale: micIconScale.value }, { rotate: `${micIconRotation.value}deg` }],
			opacity: micIconOpacity.value,
			position: "absolute" as const,
		}));

		const sendIconStyle = useAnimatedStyle(() => ({
			transform: [{ scale: sendIconScale.value }, { rotate: `${sendIconRotation.value}deg` }],
			opacity: sendIconOpacity.value,
			position: "absolute" as const,
		}));

		const handleMicrophonePress = async () => {
			try {
				console.log("🎤 handleMicrophonePress called, isRecording:", isRecording);

				// Use onStartRecording/onStopRecording if provided, otherwise use startRecording/stopRecording directly
				if (isRecording) {
					console.log("⏹️ Stopping recording...");
					if (onStopRecording) {
						await onStopRecording();
					} else if (stopRecording) {
						await stopRecording();
					}
					setCurrentVolume(0);
				} else {
					console.log("▶️ Starting recording...");
					// Check permissions before starting
					if (!checkPermissions || !startRecording) {
						console.error("❌ Voice recording functions not available");
						return;
					}

					await checkPermissions();
					setCurrentVolume(0);
					textBeforeRecordingRef.current = value;
					lastTranscribedTextRef.current = "";

					// Use onStartRecording if provided, otherwise use startRecording directly
					if (onStartRecording) {
						console.log("📞 Calling onStartRecording...");
						await onStartRecording();
					} else if (startRecording) {
						console.log("📞 Calling startRecording directly...");
						const success = await startRecording();
						console.log("📊 startRecording result:", success);
						if (!success) {
							setLayoutBeforeRecording(null);
							setCurrentVolume(0);
							textBeforeRecordingRef.current = "";
							lastTranscribedTextRef.current = "";
						}
					}

					console.log("✅ Recording should have started. isRecording prop:", isRecording);
				}
			} catch (error) {
				console.error("❌ Error in handleMicrophonePress:", error);
				setLayoutBeforeRecording(null);
				setCurrentVolume(0);
				textBeforeRecordingRef.current = "";
				lastTranscribedTextRef.current = "";
			}
		};

		const isSubmitting = useRef(false);
		const handleCancelRecording = async () => {
			try {
				if (isRecording) {
					await stopRecording();
					setCurrentVolume(0);

					// Restore the original text that was there before recording started
					onSearch(textBeforeRecordingRef.current);

					// Reset the transcribed text reference
					lastTranscribedTextRef.current = "";
					setLayoutBeforeRecording(null);
				}
			} catch (error) {
				console.error("Error canceling recording:", error);
				// Force reset state even if stop recording fails
				setLayoutBeforeRecording(null);
				setCurrentVolume(0);
				onSearch(textBeforeRecordingRef.current || "");
				textBeforeRecordingRef.current = "";
				lastTranscribedTextRef.current = "";
			}
		};

		const handleTextChange = (text: string) => {
			onSearch(text);
		};

		const displayImage = processedImage || localImage || pic;

		// Memoize the border radius based on text length - but freeze during recording
		const containerBorderRadius = useMemo(() => {
			if (isRecording && layoutBeforeRecording) {
				return layoutBeforeRecording === "expanded" ? "rounded-[1rem]" : "rounded-full";
			}
			return value.length > 30 || displayImage ? "rounded-[1rem]" : "rounded-full";
		}, [value.length, displayImage, isRecording, layoutBeforeRecording]);

		// Control values - freeze layout during recording
		const controlVals = useMemo(() => {
			if (isRecording && layoutBeforeRecording) {
				// Use the layout that was captured before recording started
				return layoutBeforeRecording === "expanded";
			}
			// Normal behavior when not recording
			return value.length > 30 && !isRecording;
		}, [value.length, isRecording, layoutBeforeRecording]);

		return (
			<View className={`${(displayImage ?? value.length > 30) && "flex-1"} w-full  relative`}>
				<View className={`${containerBorderRadius} ${displayImage || value.length > 30 ? "flex-1 py-2 pl-3" : "p-3"} w-full  bg-[#1C1C1C] `}>
					{displayImage && (
						<Pressable onPress={previewImage} className="mb-4">
							<Image source={displayImage} className="h-[60px] w-[60px] rounded-2xl" />

							{/* Loading spinner overlay */}
							{(foodDetectionLoading || searchLoading) && (
								<View
									style={{
										position: "absolute",
										top: 0,
										left: 0,
										width: 60,
										height: 60,
										backgroundColor: "rgba(0,0,0,0.5)",
										borderRadius: 16,
										justifyContent: "center",
										alignItems: "center",
									}}>
									<ActivityIndicator size="small" color="white" />
								</View>
							)}

							<Pressable
								onPress={onRemoveImage}
								style={{ position: "absolute", left: 45, top: 1 }}
								className="h-5 w-5 bg-[#6A6A6A] rounded-full flex-row justify-center items-center">
								<Ionicons name="close-sharp" size={14} color="white" />
							</Pressable>
						</Pressable>
					)}

					<View className={`flex-row items-center space-x-3 gap-2 ${controlVals ? "px-1" : ""}`}>
						{/* {!controlVals && <View>
            {isRecording ? (
              <TouchableOpacity onPress={handleCancelRecording}>
                <EvilIcons name="close" size={28} color={Colors.white.light} style={{ marginRight: 10 }} />
              </TouchableOpacity>
            ) : (
              // <ImageDropdownOption 
              //   onPhotoSelect={onPickImage ?? (() => {})} 
              //   disabled={foodDetectionLoading || searchLoading}
              // />
              <></>
            )}
          </View>} */}

						{/* Clear icon - appears when there's text and not recording */}
						{!isRecording && value && value.trim().length > 0 && (
							<TouchableOpacity
								onPress={() => {
									handleTextChange("");
									// Focus the input after clearing
									setTimeout(() => {
										if (ref && typeof ref !== "function" && ref.current) {
											ref.current.focus();
										}
									}, 100);
								}}
								style={{ marginRight: 8 }}
								hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
								<Ionicons name="close-circle-sharp" size={28} color="#D92D20" />
							</TouchableOpacity>
						)}

						{isRecording ? (
							<View style={{ flex: 1, justifyContent: "center", alignItems: "center", minHeight: 40 }}>
								<AudioRecorderWave volume={currentVolume} isActive={isRecording} />
							</View>
						) : (
							<TextInput
								ref={ref}
								className={`${displayImage ? "h-[63px]" : value.length > 30 ? "h-[50px]" : "h-full"} flex-1`}
								// autoFocus={true}
								placeholder=" Search anything"
								selectionColor={"#fff"}
								//   onKeyPress={({ nativeEvent }) => {
								//   if (nativeEvent.key === "Enter") {
								//     // Instead of preventDefault, we manually remove newlines from text
								//     if (value.trim()) {
								//       // Remove any accidental newline before navigating
								//       const sanitizedValue = value.replace(/\n/g, "");
								//       router.push({
								//         pathname: "/(call)/SearchResult",
								//         params: { search: sanitizedValue },
								//       });
								//       onClose?.();
								//     }
								//   }
								// }}
								// onSubmitEditing={() => {
								//   // Some Android keyboards still call this, so keep it as fallback
								//   if (value.trim()) {
								//     router.push({
								//       pathname: "/(call)/SearchResult",
								//       params: { search: value },
								//     });
								//     onClose?.();
								//   }
								// }}
								placeholderTextColor="rgba(236, 236, 236, .3)"
								// onChangeText={handleTextChange}
								onChangeText={async (text) => {
									// 👇 Instantly strip any newline character
									if (text.includes("\n")) {
										const sanitized = text.replace(/\n/g, "");
										handleTextChange(sanitized);

										if (sanitized.trim()) {
											// Save search to history before navigating
											const { saveSearchToHistory } = await import("@/helpers/utils/storage");
											await saveSearchToHistory(sanitized.trim());

											router.push({
												pathname: "/(call)/SearchResult",
												params: { search: sanitized },
											});
											onClose?.();
										}
									} else {
										handleTextChange(text);
									}
								}}
								value={value}
								style={[
									styles.input,
									{
										paddingLeft: controlVals || displayImage ? 0 : 50,
									},
								]}
								multiline
								numberOfLines={5}
								editable={!isRecording && !searchLoading}
								returnKeyType="search"
								onFocus={() => {
									// Trigger search on focus if there's already text
									if (value && value.trim().length > 0) {
										handleTextChange(value);
									}
								}}
							/>
						)}

						<View className={` ${displayImage && "absolute bottom-[-39px] right-2"}`}>
							{!controlVals && (
								<TouchableOpacity
									onPress={async () => {
										const hasText = value.trim().length > 0 && !isRecording;
										if (hasText) {
											// Navigate to SearchResult with search term
											try {
												const { saveSearchToHistory } = await import("@/helpers/utils/storage");
												await saveSearchToHistory(value.trim());

												router.push({
													pathname: "/(call)/SearchResult",
													params: { search: value.trim() },
												});
												onClose?.();
											} catch (error) {
												console.error("Error navigating to search result:", error);
											}
										} else {
											handleMicrophonePress();
										}
									}}
									disabled={hasPermission === false || searchLoading}
									style={{ width: 30, height: 30, justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
									{isRecording ? (
										<Image source={Icons.doneIcon} resizeMode="contain" style={{ width: 32, height: 32 }} />
									) : (
										<>
											<Animated.View style={[micIconStyle, { width: 30, height: 30, justifyContent: "center", alignItems: "center" }]}>
												<MicrophoneIcon color={Colors.white.main} width={30} height={30} />
											</Animated.View>
											<Animated.View style={[sendIconStyle, { width: 30, height: 30, justifyContent: "center", alignItems: "center" }]}>
												<SendIcon width={25} height={25} />
											</Animated.View>
										</>
									)}
								</TouchableOpacity>
							)}
						</View>
					</View>

					{controlVals && (
						<View className="flex-row justify-between items-center relative" style={{ minHeight: 28, marginTop: !displayImage ? 12 : 8 }}>
							{isRecording ? (
								<TouchableOpacity onPress={handleCancelRecording}>
									<EvilIcons name="close" size={28} color={Colors.white.light} style={{ marginRight: 10 }} />
								</TouchableOpacity>
							) : (
								// <ImageDropdownOption
								//   onPhotoSelect={onPickImage ?? (() => { })}
								//   disabled={foodDetectionLoading || searchLoading}
								// />
								<View style={{ width: 28 }} />
							)}

							<TouchableOpacity
								onPress={async () => {
									const hasText = value.trim().length > 0 && !isRecording;
									if (hasText) {
										// Navigate to SearchResult with search term
										try {
											const { saveSearchToHistory } = await import("@/helpers/utils/storage");
											await saveSearchToHistory(value.trim());

											router.push({
												pathname: "/(call)/SearchResult",
												params: { search: value.trim() },
											});
											onClose?.();
										} catch (error) {
											console.error("Error navigating to search result:", error);
										}
									} else {
										handleMicrophonePress();
									}
								}}
								disabled={hasPermission === false || searchLoading}
								style={{ width: 28, height: 28, justifyContent: "center", alignItems: "center", overflow: "hidden", marginRight: 4 }}>
								{isRecording ? (
									<Image source={Icons.doneIcon} resizeMode="contain" style={{ width: 32, height: 32 }} />
								) : (
									<>
										<Animated.View style={[micIconStyle, { width: 28, height: 28, justifyContent: "center", alignItems: "center" }]}>
											<MicrophoneIcon color={Colors.white.main} height={28} width={28} />
										</Animated.View>
										<Animated.View style={[sendIconStyle, { width: 28, height: 28, justifyContent: "center", alignItems: "center" }]}>
											<SendIcon width={25} height={25} />
										</Animated.View>
									</>
								)}
							</TouchableOpacity>
						</View>
					)}
				</View>
			</View>
		);
	}
);

export default UniversalSearchFeature;

const styles = StyleSheet.create({
	input: {
		color: "white",
		fontSize: 16,
		flex: 1,

		fontWeight: 400,
		alignItems: "center",
		fontFamily: "Nunito-SemiBold",
	},
});
