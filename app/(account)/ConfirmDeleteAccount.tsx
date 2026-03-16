import React, { useEffect, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";

import PhoneInput from "react-native-phone-number-input";

import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import CustomPhoneInput from "@/components/ui/CustomPhoneInput";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Country } from "@/helpers/types/types";
import country_data from '../../data/country_data.json';

const ConfirmDeleteAccount = () => {
	const phoneInput = useRef<PhoneInput>(null);
	const [isValid, setIsValid] = useState<Boolean>(false);
	const [phoneNumber, setPhoneNumber] = useState("");
	const [phone, setPhone] = useState('');		const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
	const [formattedValue, setFormattedValue] = useState<string | undefined>("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		validatePhoneNumber();
	}, [phoneNumber]);

	const handlePhoneNumber = async () => {
		if (!isValid) return;
		if (loading) return;
		Keyboard.dismiss();

		// console.log("Phone number", formattedValue);
		// router.push("/(auth)/OnboardingOne");
	};

	const validatePhoneNumber = () => {
		if (phoneInput.current) {
			const checkValid = phoneInput.current.isValidNumber(phoneNumber);
			setIsValid(checkValid);
		}
	};
	return (
		<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
			<Wrapper>
				<TopHeader title="Delete my account" />
				<View className="flex-1 mt-6 h-full pb-10">
					<Typography weight="800" size={24} color="#b5b5b5">
						Enter your phone number
					</Typography>
					<View className="mt-10 flex-1">
						<CustomPhoneInput
							// ref={phoneInput}
							// defaultValue={phoneNumber}
							// defaultCode="NG"
							country={selectedCountry || country_data[153]} value={phone}
							// layout="first"
							onChangeText={setPhone}
							// onChangeFormattedText={setFormattedValue}
							// containerStyle={styles.phoneContainer}
							// textContainerStyle={styles.textInput}
							// codeTextStyle={styles.codeText}
							// placeholder="Enter phone number"
							// textInputStyle={styles.numberText}
							// withDarkTheme
							// withShadow
						/>
					</View>
					<AppButton isLoading={loading} disabled={!isValid} variant="danger" title="Permanently delete my account" handlePress={handlePhoneNumber} />
				</View>
			</Wrapper>
		</KeyboardAvoidingView>
	);
};
const styles = StyleSheet.create({
	container: {
		padding: 20,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#1C1C1C",
	},
	phoneContainer: {
		width: "100%",
		backgroundColor: "#1C1C1C",
		borderRadius: 25,
		overflow: "hidden",
	},
	textInput: {
		backgroundColor: "#1C1C1C",
		color: "#ececec",
		paddingLeft: 0,
	},
	codeText: {
		color: "#ececec",
		fontWeight: "bold",
		fontSize: 16,
	},
	numberText: {
		color: "#ececec",
		fontSize: 16,
	},
});
export default ConfirmDeleteAccount;
