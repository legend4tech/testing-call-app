

import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Image, Pressable, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useForm } from "react-hook-form";
import TextDescription from "@/components/ui/TextDescription";
import { MaterialIcons } from "@expo/vector-icons";
import TopHeader from "@/components/ui/TopHeader";
import QuestionaireSheet from "@/components/bottomsheet/QuestionaireSheet";
import useSendCallRequest, { CallQuestionnaire } from "@/hooks/useSendCallRequest";
import { setCallData } from "@/redux/reducers/callSlice";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import showToast from "@/helpers/utils/showToast";
import Icons from "@/constants/Icons";

type CallIntent = "browsing_inquiry" | "enquiry" | "ready_to_buy";

interface IntentOption {
	id: CallIntent;
	label: string;
	description: string;
	icon: any;
}

const intentOptions: IntentOption[] = [
	{
		id: "browsing_inquiry",
		label: "Browsing",
		description: "I'm just checking to see what is available.",
		icon: Icons.browsingCall,
	},
	{
		id: "enquiry",
		label: "Enquiry",
		description: "I have questions about this product or services",
		icon: Icons.enquiryCall,
	},
	{
		id: "ready_to_buy",
		label: "Ready to buy",
		description: "I want to place an order now",
		icon: Icons.readyToBuyCall,
	},
];

const questionaire = [
	{ id: 1, label: "How urgent is your request?", options: ["Very urgent", "Somewhat urgent", "Not urgent"] },
	{ id: 2, label: "Is this a one-time request?", options: ["Yes", "No"] },
	{ id: 3, label: "Where do you need this product/ service?", options: ["Home", "Office", "Other"] },
	{ id: 4, label: "How often would you need this product/ service?", options: ["Once", "Occasionally", "Very often"] },
];

const BeforeYouCall = () => {
	const { control, getValues } = useForm();
	const dispatch = useDispatch();
	const { userInfo } = useSelector((state: RootState) => state.user);
	const call = useSelector((state: RootState) => state.call);
	const [selectedIntent, setSelectedIntent] = useState<CallIntent | null>(null);
	const [isReadyToPay, setIsReadyToPay] = useState(false);
	const [showQuestionnaire, setShowQuestionnaire] = useState(false);
	const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: string }>({});

	const { callee_id, call_type, id_type, source, call_ui_type, callee_name, callee_full_name, callee_profile_image_url } = useLocalSearchParams<{
		callee_id?: string;
		call_type?: "audio" | "video";
		id_type?: "store_id" | "product_id" | "keyword_id" | "callee_id";
		source?: "store" | "product" | "keyword" | "user";
		call_ui_type?: "store" | "keyword";
		callee_name?: string;
		callee_full_name?: string;
		callee_profile_image_url?: string;
	}>();

	// Priority: route params > Redux state
	const finalCalleeId = callee_id || call.callee_id;
	const finalCallType = (call_type as "audio" | "video") || call.call_type;

	/**
	 * Determine the ID type dynamically
	 * Priority: explicit id_type > source > format detection
	 * Default to callee_id for UUIDs (user-to-user calls) unless explicitly specified as store
	 */
	const determineIdType = (): "store_id" | "product_id" | "keyword_id" | "callee_id" => {
		// Priority 1: Explicit id_type from params
		if (id_type) return id_type;
		
		// Priority 2: Source-based determination
		if (source === "product") return "product_id";
		if (source === "store") return "store_id";
		if (source === "keyword") return "keyword_id";
		if (source === "user") return "callee_id";
		
		// Priority 3: Format-based detection
		if (finalCalleeId) {
			// Integer format = product_id or keyword_id
			if (/^\d+$/.test(finalCalleeId)) {
				return "product_id"; // Default to product_id for integers
			}
			// UUID format = could be store_id or callee_id
			// Default to callee_id (user-to-user call) for UUIDs unless explicitly specified
			// This fixes the issue where users without stores couldn't call users with stores
			if (finalCalleeId.includes("-") && finalCalleeId.length > 30) {
				return "callee_id"; // Changed default from store_id to callee_id
			}
		}
		
		// Default fallback: callee_id (user-to-user call)
		// This is safer than defaulting to store_id, as it allows user-to-user calls
		return "callee_id";
	};

	const finalIdType = determineIdType();


	// Determine if questionnaire is required (store/product/keyword calls require it, user-to-user calls don't)
	const requiresQuestionnaire = finalIdType === "store_id" || finalIdType === "product_id" || finalIdType === "keyword_id" || finalIdType === "callee_id";
	// NOTE: callee_id calls (user-to-user) do NOT require questionnaire

	// Use the custom hook to send call requests
	const { sendCallRequest, error } = useSendCallRequest({
		userInfo,
		calleeId: finalCalleeId,
		callType: finalCallType,
		idType: finalIdType,
	});

	/**
	 * Set call data in Redux from route params if provided
	 */
	React.useEffect(() => {
		let finalCallUiType: "store" | "keyword" | undefined = undefined;
		if (call_ui_type) {
			finalCallUiType = call_ui_type;
		} else if (source === "store") {
			finalCallUiType = "store";
		} else if (source === "keyword") {
			finalCallUiType = "keyword";
		}

		if (callee_id || call_type || call_ui_type) {
			dispatch(
				setCallData({
					callee_id: finalCalleeId || null,
					call_type: finalCallType || null,
					...(finalCallUiType && { call_ui_type: finalCallUiType }),
					// Store store_id when it's a store call (for call reviews)
					// According to call.md, store_id is needed for call reviews
					...(finalIdType === "store_id" && finalCalleeId && { store_id: finalCalleeId }),
				})
			);
		}
	}, [callee_id, call_type, call_ui_type, source, dispatch, finalCalleeId, finalCallType, finalIdType]);

	const handleReadyToPayChange = (checked: boolean) => {
		setIsReadyToPay(checked);
		// For store/product/keyword calls, show questionnaire when intent is selected
		// For user-to-user calls, questionnaire is optional
		if (checked && selectedIntent && requiresQuestionnaire) {
			setShowQuestionnaire(true);
		} else {
			setShowQuestionnaire(false);
		}
	};

	const handleIntentSelect = (intent: CallIntent) => {
		setSelectedIntent(intent);
		// For store/product/keyword calls, show questionnaire if ready to pay
		// For user-to-user calls, questionnaire is optional
		if (isReadyToPay && requiresQuestionnaire) {
			setShowQuestionnaire(true);
		}
	};

	/**
	 * Map questionnaire answers to API format
	 */
	const mapQuestionnaireAnswers = (): CallQuestionnaire | null => {
		if (!requiresQuestionnaire) {
			return null; // User-to-user calls don't require questionnaire
		}

		// Validate that all required fields are present
		if (!selectedIntent) {
			showToast("error", "Please select an intent type");
			return null;
		}

		const requestDescription = getValues("description")?.trim() || "";
		if (requestDescription.length < 100) {
			showToast("error", "Description must be at least 100 characters");
			return null;
		}

		// Map urgency level
		const urgencyAnswer = selectedAnswers["1"]; // Question 1: "How urgent is your request?"
		let urgency_level: "very_urgent" | "somewhat_urgent" | "not_urgent" = "not_urgent";
		if (urgencyAnswer === "Very urgent") {
			urgency_level = "very_urgent";
		} else if (urgencyAnswer === "Somewhat urgent") {
			urgency_level = "somewhat_urgent";
		} else if (urgencyAnswer === "Not urgent") {
			urgency_level = "not_urgent";
		} else if (!urgencyAnswer) {
			showToast("error", "Please select urgency level");
			return null;
		}

		// Map is_one_time
		const oneTimeAnswer = selectedAnswers["2"]; // Question 2: "Is this a one-time request?"
		let is_one_time = false;
		if (oneTimeAnswer === "Yes") {
			is_one_time = true;
		} else if (oneTimeAnswer === "No") {
			is_one_time = false;
		} else if (!oneTimeAnswer) {
			showToast("error", "Please specify if this is a one-time request");
			return null;
		}

		// Map location_type
		const locationAnswer = selectedAnswers["3"]; // Question 3: "Where do you need this product/ service?"
		let location_type: "home" | "office" | "other" = "home";
		if (locationAnswer === "Home") {
			location_type = "home";
		} else if (locationAnswer === "Office") {
			location_type = "office";
		} else if (locationAnswer === "Other") {
			location_type = "other";
		} else if (!locationAnswer) {
			showToast("error", "Please select location type");
			return null;
		}

		// Map frequency_type
		const frequencyAnswer = selectedAnswers["4"]; // Question 4: "How often would you need this product/ service?"
		let frequency_type: "once" | "occasionally" | "very_often" = "once";
		if (frequencyAnswer === "Once") {
			frequency_type = "once";
		} else if (frequencyAnswer === "Occasionally") {
			frequency_type = "occasionally";
		} else if (frequencyAnswer === "Very often") {
			frequency_type = "very_often";
		} else if (!frequencyAnswer) {
			showToast("error", "Please select frequency type");
			return null;
		}

		return {
			intent_type: selectedIntent,
			request_description: requestDescription,
			urgency_level,
			is_one_time,
			location_type,
			frequency_type,
			questionnaire_confirmed: true, // User has confirmed by clicking Continue
		};
	};

	/**
	 * Handle Continue button click - initiate call after questionnaire
	 */
	const handleContinue = async () => {
		// For store/product/keyword calls, validate and map questionnaire
		const questionnaire = requiresQuestionnaire ? mapQuestionnaireAnswers() : null;
		
		if (requiresQuestionnaire && !questionnaire) {
			// Validation failed, error toast already shown
			return;
		}

		// Validate intent is selected (only required for store/product/keyword calls)
		if (requiresQuestionnaire && !selectedIntent) {
			showToast("error", "Please select an intent type");
			return;
		}

		// Get the description/call_request message from the form
		const callRequestMessage = getValues("description")?.trim() || "";

		if (requiresQuestionnaire && callRequestMessage.length < 100) {
			showToast("error", "Request description must be at least 100 characters");
			return;
		}


		// Navigate to CallRequest IMMEDIATELY (before closing modal or sending request)
		// Use a temporary channel_id that will be updated when call_started event arrives
		const tempChannelId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
		
		// console.log("✅ Navigating to CallRequest immediately with temp channel_id:", tempChannelId);
		
		// Navigate immediately - this should happen synchronously
		router.replace({
			pathname: "/(buy)/CallRequest",
			params: {
				channel_id: tempChannelId,
				callee_id: finalCalleeId || undefined,
				call_type: finalCallType || "audio",
				...(callRequestMessage && { call_request: callRequestMessage }),
				_pending: "true", // Mark as pending so CallRequest knows to wait for real channel_id
				...(callee_name && { callee_name }),
				...(callee_full_name && { callee_full_name }),
				...(callee_profile_image_url && { callee_profile_image_url }),
			},
		});

		// Close questionnaire after navigation
		setShowQuestionnaire(false);

		// Send the call request in the background (non-blocking)
		// This will trigger call_started event which will update the channel_id
		// For store/product/keyword calls, we need to pass questionnaire
		// For user-to-user calls, we should NOT send questionnaire (backend doesn't expect it)
		const result = await sendCallRequest(callRequestMessage, requiresQuestionnaire ? questionnaire || undefined : undefined);
		if (!result.success) {
			const errorMessage = result.error || error || "Failed to initiate call. Please try again.";
			console.error("❌ Failed to send call request:", errorMessage);
			showToast("error", errorMessage);
			// Navigate back on error
			router.back();
		}
	};

	const router = useRouter();

	return (
		<>
			<Wrapper>
				<TopHeader title="Before you call" otherStyle={{ paddingHorizontal: 0 }} />
				<KeyboardAwareScrollView
					bottomOffset={240}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
					style={{ backgroundColor: Colors.primary.main }}
					contentContainerStyle={{ paddingBottom: 140, }}>
					<View className="flex-1 bg-primary">
						<Typography size={16} weight="400" color="#999999" style={{ marginBottom: 24, lineHeight: 24 }}>
							To connect you to the right vendor faster, choose why you are calling
						</Typography>

						{/* Illustration */}
						<View className="flex-row justify-center mb-6">
							<Image source={images.cuate} className="w-[185px] h-[180px]" resizeMode="contain" />
						</View>

						{/* Intent Options - No radio buttons, just card selection */}
						<View className="mt-4 gap-3">
							{intentOptions.map((option) => {
								const isSelected = selectedIntent === option.id;
								return (
									<Pressable
										key={option.id}
										onPress={() => handleIntentSelect(option.id)}
										className={`p-5 rounded-[30px] border ${
											isSelected ? "border-[#00B4A0] bg-[#063933]" : "border-[#292929] bg-[#141414]"
										}`}>
										<View className="flex-row items-start gap-3">
											
												<Image source={option.icon} className="w-6 h-6" resizeMode="contain" />
										
											{/* Text content */}
											<View className="flex-1">
												<Typography size={16} weight="600" color={Colors.white.light}>
													{option.label}
												</Typography>
												<Typography size={14} weight="400" color="#999999" style={{ marginTop: 4, lineHeight: 20 }}>
													{option.description}
												</Typography>
											</View>
										</View>
									</Pressable>
								);
							})}
						</View>

						{/* Warning message */}
						<Typography size={14} weight="400" color="#DC6803" style={{ marginTop: 20, marginBottom: 24 }}>
							Some vendors may only answer enquiry or ready to buy calls
						</Typography>

						{/* Describe your request */}
						<View className="mt-4">
							<TextDescription
								maxChar={250}
								placeHolder="Type here..."
								name="description"
								control={control}
								title={requiresQuestionnaire ? "Describe your request (minimum 100 characters)" : "Describe your request"}
							/>
						
						</View>

						{/* Ready to pay checkbox - only show for store/product/keyword calls */}
						{requiresQuestionnaire && (
							<Pressable onPress={() => handleReadyToPayChange(!isReadyToPay)} className="flex-row items-start mt-6 w-full">
								<Pressable
									onPress={() => handleReadyToPayChange(!isReadyToPay)}
									className={`h-6 w-6 rounded-md mr-3 items-center justify-center mt-0.5 ${
										isReadyToPay ? "bg-[#00B4A0] border-[#00B4A0]" : "border-2 border-[#666666] bg-transparent"
									}`}>
									{isReadyToPay && <MaterialIcons name="done" size={16} color="white" />}
								</Pressable>
								<Typography size={16} weight="400" color="#CCCCCC" style={{ flex: 1, lineHeight: 24 }}>
									I am ready to pay for the item or service I searched for
								</Typography>
							</Pressable>
						)}

						{/* Continue button for user-to-user calls (no questionnaire required) */}
						{!requiresQuestionnaire && selectedIntent && (
							<View className="mt-6">
								<Pressable
									onPress={handleContinue}
									className="bg-[#0B5297] rounded-xl py-4 items-center justify-center">
									<Typography size={16} weight="600" color={Colors.white.light}>
										Continue
									</Typography>
								</Pressable>
							</View>
						)}
					</View>
				</KeyboardAwareScrollView>
			</Wrapper>

			{/* Questionnaire BottomSheet - shown when checkbox is checked (only for store/product/keyword calls) */}
			{requiresQuestionnaire && (
				<QuestionaireSheet
					onRightBtnClick={handleContinue}
					data={questionaire}
					snapPoints={["70%"]}
					visible={showQuestionnaire}
					onClose={() => {
						setShowQuestionnaire(false);
						setIsReadyToPay(false);
					}}
					rightText="Continue"
					title="One more step"
					selectedAnswers={selectedAnswers}
					setSelectedAnswers={setSelectedAnswers}
				/>
			)}
		</>
	);
};

export default BeforeYouCall;