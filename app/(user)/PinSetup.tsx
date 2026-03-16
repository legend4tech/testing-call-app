import React, { useState } from "react";
import { Image, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";

import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import Icons from "@/constants/Icons";
import { useRouter } from "expo-router";

const PinSetup = () => {
	const router = useRouter();
	const [code, setCode] = useState<string>("");
	const [isOtpValid, setIsOtpValid] = useState<boolean>(false);
	return (
		<Wrapper>
			<TopHeader title="Pin" otherStyle={{paddingHorizontal:0}}/>
			<View style={{ flex: 1, marginTop: 30 }}>
				<Pressable onPress={()=>router.push("/Pin/Change_Pin")} className="flex-row justify-between items-center">

				<Typography size={20} weight="600" style={{}}>
				Change pin
				</Typography>
				<TouchableOpacity >
					<Image source={Icons.arrowRight1}/>
				</TouchableOpacity>
				</Pressable>
				{/* <Otp onValidityChange={setIsOtpValid} onSubmit={(value) => setCode(value)} isFormEditable={true} numberOfInputs={6} /> */}
			</View>
			{/* <AppButton title="Proceed" disabled={!isOtpValid} handlePress={() => {}} /> */}
		</Wrapper>
	);
};

export default PinSetup;

const styles = StyleSheet.create({});
