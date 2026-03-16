import { StyleSheet, View, Image, Pressable } from "react-native";
import React, { useEffect, useState } from "react";


import ToggleSwitch from "@/components/ui/ToggleSwitch";


import { router, useRouter } from "expo-router";

import Icons from "@/constants/Icons";
import Wrapper from "@/components/ui/Wrapper";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import AppModal from "@/components/modals/AppModal";
import { Colors } from "@/constants/Colors";

const FingerPrintSetup = () => {
	const router = useRouter();
	const [isDisableModal, setIsDisableModal] = useState(false);
	const [fingerPrint, setFingerPrint] = useState({
		transaction: false,
		account: false,
	});

	const handleToggleChange = (permission: any) => (value: any) => {
		setFingerPrint((prev) => ({
			...prev,
			[permission]: value,
		}));
	};

	if (fingerPrint.transaction || fingerPrint.account) {
		// router.push("/(user)/VerifyFingerprint");
	}

	return (
		<Wrapper>
			<TopHeader title="Fingerprint verification" />
			<View style={styles.permissionRow}>
			
			</View>
			<Typography size={22} weight="600" align="center" style={{marginTop:8}}>Touch fingerprint sensor </Typography>
			<Typography size={22} weight="600" align="center"> to verify your fingerprint</Typography>
			
<Image source={Icons.thumb} className="mx-auto mt-10"/>
	
		</Wrapper>
	);
};

export default FingerPrintSetup;

const styles = StyleSheet.create({
	permissionRow: {
		marginTop: 30,
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
		overflow: "hidden",
		alignItems: "center",
	},
});
