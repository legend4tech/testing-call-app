

import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import AppPicker from "@/components/ui/AppPicker";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
// import ComfirmAlert from "@/components/ui/ComfirmAlert";


import React, { useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// import RNPickerSelect from "react-native-picker-select";

const SetCurrency = () => {
	const [currency, setCurrency] = useState({ label: "Nigerian Naira (NGN)", value: "Nigerian Naira (NGN)" });
	const [isSuccess, setIsSuccess] = useState<boolean>(false);
	const insets = useSafeAreaInsets();

	const currencyOptions = [
		{ label: "Nigerian Naira (NGN)", value: "Nigerian Naira (NGN)" },
		{ label: "US Dollar (USD)", value: "US Dollar (USD)" },
		{ label: "Euro (EUR)", value: "Euro (EUR)" },
		// Add more currencies here
	];

	const handlePress = () => {
		setIsSuccess(true);
	};

	return (
		<Wrapper useBottomSafeArea={false}>
			<TopHeader title="Currency" otherStyle={{paddingHorizontal:0}}/>
			<View style={{ flex: 1 }}>
				<Typography size={16} style={styles.title}>Change your preferred currency</Typography>

				<AppPicker options={currencyOptions} bgStyle="#141414" selectedValue={currency} onValueChange={setCurrency} />
				{/* <View style={styles.pickerContainer}>
					<RNPickerSelect onValueChange={(value) => setCurrency(value)} items={currencyOptions} value={currency} style={pickerSelectStyles} />
				</View> */}
			</View>
<View className="absolute right-5 left-5" style={{bottom:insets.bottom,paddingBottom:Platform.OS==="android"?4:0}}>

			<AppButton title="Save"  />
</View>
			{/* {isSuccess ? <ComfirmAlert text="Currency updated successfully" isVisible={isSuccess} onHide={() => setIsSuccess(false)} /> : <></>} */}
		</Wrapper>
	);
};

export default SetCurrency;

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


