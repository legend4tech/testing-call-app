
import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import AppPicker from "@/components/ui/AppPicker";
// import ComfirmAlert from "@/components/ui/ComfirmAlert";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";

import { Colors } from "@/constants/Colors";

import React, { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SetLanguage = () => {
	const [language, setLanguage] = useState({ label: "English (UK)", value: "English (UK)" });
	const [isSuccess, setIsSuccess] = useState<boolean>(false);
	const insets = useSafeAreaInsets();
	const languageOptions = [
		{ label: "English (UK)", value: "English (UK)" },
		{ label: "English (US)", value: "English (US)" },
		// Add more languages here
	];

	const handlePress = () => {
		setIsSuccess(true);
	};

	return (
		<Wrapper useBottomSafeArea={false}>
			<View className=" bg-primary" style={{ flex: 1 }}>
				<TopHeader title="Language" otherStyle={{paddingHorizontal:0}}/>
				<View className=" flex-1">
					<Typography size={16} style={styles.title}>Change your preferred language</Typography>

					<AppPicker bgStyle="#141414" options={languageOptions} selectedValue={language} onValueChange={setLanguage} />
				</View>
			</View>
				<View className="absolute  right-5 left-5" style={{bottom:insets.bottom,paddingBottom:Platform.OS==="android"?4:0}}>
					<AppButton title="Save"  handlePress={handlePress} />
				</View>
		</Wrapper>
	);
};

export default SetLanguage;

const styles = StyleSheet.create({
	title: {
		color: Colors.white.dark,
	
		fontWeight: "400",
		marginTop: 20,
		marginBottom: 20,
	},

	pickerContainer: {
		backgroundColor: Colors.primary.main,
		borderRadius: 200,
		marginTop: 20,
	},
});

const pickerSelectStyles = StyleSheet.create({
	inputIOS: {
		color: "#fff",
		padding: 16,
		backgroundColor: "#292929",
		borderRadius: 8,
	},
	inputAndroid: {
		color: "#fff",
		padding: 16,
		backgroundColor: "#292929",
		borderRadius: 8,
	},
});
