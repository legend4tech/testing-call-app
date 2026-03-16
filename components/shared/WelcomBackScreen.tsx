import React, { useState } from "react";

import {
	Alert,
	Keyboard,
	KeyboardAvoidingView,
	Platform,
	Pressable,
	StyleSheet,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";

import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import usePinAuth from "@/helpers/types/auth/usePinAuth";
import showToast from "@/helpers/utils/showToast";
import useAuth from "@/hooks/useAuth";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import GradientBtn from "../buttons/GradientBtn";
import Otp from "../formatting/OtpInput";
import GradientText from "../ui/GradientText";
import Wrapper from "../ui/Wrapper";
import useBiometric from "./useBiometric";

const maxAttempts = 4;
const WelcomBackScreen = () => {
	const [code, setCode] = useState("");
	const [loading, setLoading] = useState(false);
	const [isOtpValid, setIsOtpValid] = useState<boolean>(false);
	const dispatch = useDispatch();
	const [attempts, setAttempts] = useState(0);
	const { verifyTransPin, isVerifyingPin } = useAuth();
	const { verifyPinForCurrentUser, checkIfPinSet, otpField, setPinForCurrentUser } = usePinAuth();
	const userInfo = useSelector((state: RootState) => state.user.userInfo);
	const { handleBiometricAuth, isBiometricSupported, isEnrolled, biometricType } = useBiometric();
	const goto = () => {
		setAttempts(0);
		dispatch(setState({ key: "isUserLockedOut", value: false }));
	};
	const handleLogin = async () => {
		setLoading(true);
		try {
			if (attempts === maxAttempts) return Alert.alert("You have reached the maximum number of attempts");
			const isPinSetLocally = await checkIfPinSet();
			const isPinSetBackend = userInfo?.has_pin_set;

			if (isPinSetLocally) {
				const res = await verifyPinForCurrentUser(code);
				if (res) return goto();

				// Clear input field immediately when pin is incorrect
				if (otpField.current) {
					otpField.current.clearField();
				}
				setCode("");
				setAttempts((prev) => prev + 1);
				showToast("error", "Incorrect Pin");
			} else if (!isPinSetLocally && isPinSetBackend) {
				verifyTransPin(
					{ pin: code },
					{
						onSuccess: async (data, variables) => {
							const res = await setPinForCurrentUser(variables.pin);
							if (res) {
								goto();
							} else {
								// If setting pin fails, clear the field
								if (otpField.current) {
									otpField.current.clearField();
								}
								setCode("");
								setAttempts((prev) => prev + 1);
							}
						},
						onError: () => {
							// Clear input field immediately when pin verification fails
							if (otpField.current) {
								otpField.current.clearField();
							}
							setCode("");
							setAttempts((prev) => prev + 1);
							showToast("error", "Incorrect Pin");
						},
					}
				);
			}
		} catch (err: any) {
			console.error(err);
			showToast("error", "incorrect Pin");
			// Clear input field on any error
			if (otpField.current) {
				otpField.current.clearField();
			}
			setCode("");
			setAttempts((prev) => prev + 1);
		} finally {
			setLoading(false);
		}
	};

	const handleForgotPin = async () => {
		goto();
		router.replace("/phoneNumber/forgotPin");
		dispatch(setState({ key: "forgotPin", value: "true" }));
	};
	const handleBiometricAuthentication = async () => {
		const response = await handleBiometricAuth();
		if (response) goto();
	};

	return (
		<View style={[{ flex: 1 }, StyleSheet.absoluteFill]}>
			<Wrapper>
				<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
					<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
						<View style={{ flex: 1, marginTop: 30 }}>
							<Typography align="center" color={Colors.white.dark} lineHeight={50} weight="600" size={30}>
								Welcome back
							</Typography>
							{isEnrolled ? (
								<>
									<Typography style={{ marginTop: 10 }} color={Colors.white.dark} size={26} weight="800" align="center">
										Enter pin or touch the
									</Typography>
									<Typography style={{ marginTop: 5 }} color={Colors.white.dark} size={26} weight="800" align="center">
										{biometricType === "fingerprint" ? "fingerprint sensor" : "face icon below"}
									</Typography>
								</>
							) : (
								<Typography style={{ marginTop: 10 }} color={Colors.white.dark} size={26} weight="800" align="center">
									Enter pin
								</Typography>
							)}

							<View style={{ marginVertical: 37, width: "80%", marginHorizontal: "auto" }}>
								<Otp
									ref={otpField}
									onValidityChange={setIsOtpValid}
									onSubmit={(value) => setCode(value)}
									isFormEditable={true}
									numberOfInputs={6}
									autoFocus={!(isBiometricSupported && isEnrolled)}
								/>
							</View>

							{isBiometricSupported && isEnrolled && (
								<Pressable disabled={loading} onPress={handleBiometricAuthentication} style={{ marginHorizontal: "auto" }}>
									<MaterialCommunityIcons name={biometricType === "fingerprint" ? "fingerprint" : "face-recognition"} color="#303030" size={60} />
								</Pressable>
							)}
							<TouchableOpacity onPress={handleForgotPin} className="ml-auto">
								{/* <Typography color={Colors.primary.darkBlue} size={16} weight="700" style={{ textAlign: 'right', marginTop: 13 }}>
                  Forgot Pin?
                </Typography> */}
								<GradientText colors={["#1288FC", "#0B5297"]} text=" Forgot Pin?" size={16} weight="600" />
							</TouchableOpacity>
							<View className=" absolute right-2 bottom-5 left-2">
								<GradientBtn
									disabled={!isOtpValid}
									isLoading={loading || isVerifyingPin}
									handlePress={handleLogin}
									title="Login"
									weight="600"
									size={16}
									color="#fff"
								/>
							</View>
						</View>
					</KeyboardAvoidingView>
				</TouchableWithoutFeedback>
			</Wrapper>
		</View>
	);
};
export default WelcomBackScreen;
