import QuestionaireSheet from "@/components/bottomsheet/QuestionaireSheet";
import Typography from "@/components/formatting/Typography";
import TextDescription from "@/components/ui/TextDescription";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import useSendCallRequest from "@/hooks/useSendCallRequest";
import { setCallData } from "@/redux/reducers/callSlice";
import { RootState } from "@/redux/store";
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Image, Pressable, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useDispatch, useSelector } from "react-redux";

const questionaire = [
	{ id: 1, label: "How urgent is your request?", options: ["Very urgent", "Somewhat urgent", "Not urgent"] },
	{ id: 2, label: "Is this a one-time request?", options: ["Yes", "No"] },
	{ id: 3, label: "Where do you need this product/ service?", options: ["Home", "Office", "Other"] },
	{ id: 4, label: "How often would you need this product/ service?", options: ["Once", "Occasionally", "Very often"] },
];


const ConfirmTermsOfCall = () => {
	const [isSelected, setIsSelected] = useState(false);
	const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: string }>({});
	// console.log(isSelected);
	const { comingFrom, callee_id, call_type, id_type, source, call_ui_type, intent } = useLocalSearchParams<{
		comingFrom?: string;
		callee_id?: string;
		call_type?: "audio" | "video";
		id_type?: "store_id" | "product_id" | "keyword_id" | "callee_id";
		source?: "store" | "product" | "keyword" | "user";
		call_ui_type?: "store" | "keyword";
		intent?: "browsing_inquiry" | "enquiry" | "ready_to_buy";
	}>();
	console.log(source);
	const { userInfo } = useSelector((state: RootState) => state.user);
	const call = useSelector((state: RootState) => state.call);
	const dispatch = useDispatch();
	const textInputRef = useRef<TextInput>(null);
	const { control, getValues } = useForm();

	// Priority: route params > Redux state
	const finalCalleeId = callee_id || call.callee_id;
	const finalCallType = (call_type as "audio" | "video") || call.call_type;

	/**
	 * Determine the ID type dynamically based on:
	 * 1. Explicit id_type param (highest priority)
	 * 2. Source param (maps to id_type)
	 * 3. ID format inference (UUID vs integer)
	 * 4. Default to store_id
	 */
	const determineIdType = (): "store_id" | "product_id" | "keyword_id" | "callee_id" => {
		// 1. If explicitly provided, use it
		if (id_type) {
			return id_type;
		}

		// 2. If source is provided, map it to id_type
		if (source === "product") return "product_id";
		if (source === "store") return "store_id";
		if (source === "keyword") return "keyword_id";
		if (source === "user") return "callee_id";

		// 3. Try to infer from ID format
		if (finalCalleeId) {
			// UUID format (contains hyphens) = store_id or callee_id
			// Example: "fce7dfed-b91e-44ac-a3fa-ebccc6ea3649"
			if (finalCalleeId.includes("-") && finalCalleeId.length > 30) {
				// Default to store_id for UUIDs (most common case)
				return "store_id";
			}
			// Integer format = product_id or keyword_id
			// Example: "482", "559"
			else if (/^\d+$/.test(finalCalleeId)) {
				// Default to product_id for integers (most common case)
				return "product_id";
			}
		}

		// 4. Default fallback
		return "store_id";
	};

	const finalIdType = determineIdType();

	// Use the custom hook to send call requests
	// Note: callRequest will be passed when calling sendCallRequest
	const { sendCallRequest, error } = useSendCallRequest({
		userInfo,
		calleeId: finalCalleeId,
		callType: finalCallType,
		idType: finalIdType,
		intent: intent as "browsing_inquiry" | "enquiry" | "ready_to_buy" | undefined,
	});

	const [desc] = useState("");
	const shouldDisableCheckbox = comingFrom === "chatScreen" && desc.trim().length <= 0;
	/**
	 * Set call data in Redux from route params if provided
	 * This ensures callee_id and call_type are available when initiating the call
	 */
	useEffect(() => {
		// Priority: route params > Redux state
		const finalCalleeId = callee_id || call.callee_id;
		const finalCallType = (call_type as "audio" | "video") || call.call_type;

		// Determine call_ui_type: from param, or infer from source, or default to undefined
		let finalCallUiType: "store" | "keyword" | undefined = undefined;
		if (call_ui_type) {
			finalCallUiType = call_ui_type;
		} else if (source === "store") {
			finalCallUiType = "store";
		} else if (source === "keyword") {
			finalCallUiType = "keyword";
		}

		// Update Redux if we have new data from params
		if (callee_id || call_type || call_ui_type) {
			dispatch(
				setCallData({
					callee_id: finalCalleeId || null,
					call_type: finalCallType || null,
					...(finalCallUiType && { call_ui_type: finalCallUiType }),
				})
			);
		}
	}, [callee_id, call_type, call_ui_type, source, dispatch]);

	/**
	 * STEP 3: Initiate Call Flow
	 *
	 * This function is called when user confirms terms and clicks "Continue"
	 * It sends a WebSocket message to the server to start a call
	 *
	 * Flow:
	 * 1. User clicks "Continue" → handleNavigation() is called
	 * 2. Send WebSocket message: { type: "start_call", caller_id, callee_id, call_type }
	 * 3. Server processes and sends back: call_started event with { channel_id, token }
	 * 4. CallEventHandler (global) receives call_started and navigates to CallRequest screen
	 * 5. CallRequest screen shows "Ringing..." then auto-navigates to CallInProgress
	 * 6. CallInProgress starts LiveKit connection
	 */
	const handleNavigation = async () => {
		setIsSelected(false);

		// Get the description/call_request message from the form (fresh value)
		const callRequestMessage = getValues("description")?.trim() || "";

		console.log("📞 Initiating call:", {
			calleeId: finalCalleeId,
			callType: finalCallType,
			idType: finalIdType,
			callerId: userInfo?.id,
			fromParams: { callee_id, call_type, id_type, source },
			fromRedux: { callee_id: call.callee_id, call_type: call.call_type },
			callRequest: callRequestMessage,
		});

		// Use the custom hook to send the call request with the fresh callRequest message
		const result = await sendCallRequest(callRequestMessage);

		if (!result.success) {
			const errorMessage = result.error || error || "Failed to initiate call. Please try again.";
			console.error("❌ Failed to send call request:", errorMessage);
			// TODO: Show error toast to user
		}
	};

	const handleViewPress = () => {
		textInputRef.current?.focus();
	};

	return (
		<Wrapper paddingH={0} useTopSafeArea={false} useBottomSafeArea={false}>
			<KeyboardAwareScrollView
				bottomOffset={240}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator-={false}
				style={{ backgroundColor: Colors.primary.main }}
				contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: 16 }}>
				<View className=" flex-1 bg-primary">
					<View>
						<View className="flex-1">
							<View className="flex-row justify-center mt-9">
								<Image source={images.cuate} className="w-[253.03px] h-[245.51]" />
							</View>
							<Typography size={16} weight="400" color={Colors.white.light} style={{ marginVertical: 29 }}>
								To ensure vendors only attend to calls that end in business deals we need you to confirm that you are ready to pay for the product or
								service you are searching for before initiating this call.
							</Typography>
							<Typography size={16} weight="400" color={Colors.white.light}>
								Your account will be suspended after two spam calls that went through to a vendor but didn’t end in an order.
							</Typography>

							{
								<View className="mt-3">
									{/* <Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginBottom: 8 }}>
                        Describe your request
                      </Typography> */}
									{/* <TextInput
                            ref={textInputRef}
                            className="text-white w-full bg-transparent text-base font-semibold text-[16px] h-full"
                            placeholder="Type here..."
                            placeholderTextColor={Colors.white.dark}
                            selectionColor="#ffffff"
                            value={desc}
                            onChangeText={setDesc}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            style={{
                              minHeight: 100,
                              maxHeight: 100,
                            }}
                          /> */}

									<TextDescription maxChar={250} placeHolder="Type here..." name="description" control={control} title="Describe your request" />
								</View>
							}
						</View>
						{/* <AppButton title='Continue' handlePress={handleNavigation} /> */}
					</View>
					<Pressable onPress={() => setIsSelected(!isSelected)} className="flex-row items-center mt-5 w-full">
						<Pressable
							disabled={shouldDisableCheckbox}
							onPress={() => setIsSelected(!isSelected)}
							className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? "bg-[#0B5297]" : shouldDisableCheckbox ? "border border-[#454545]" : "border border-[#ECECEC]"}`}>
							{isSelected && <MaterialIcons name="done" size={16} color="white" />}
						</Pressable>
						<Typography size={16} weight="500" color={shouldDisableCheckbox ? Colors.gray.dark : Colors.white.light} style={{ flex: 1 }}>
							I am ready to pay for the item or service I searched for
						</Typography>
					</Pressable>
				</View>
			</KeyboardAwareScrollView>
			<QuestionaireSheet
				onRightBtnClick={handleNavigation}
				data={questionaire}
				snapPoints={["62%"]}
				visible={isSelected}
				onClose={() => setIsSelected(false)}
				rightText="Continue"
				title="One more step"
				selectedAnswers={selectedAnswers}
				setSelectedAnswers={setSelectedAnswers}
			/>
		</Wrapper>
	);
};

export default ConfirmTermsOfCall;
