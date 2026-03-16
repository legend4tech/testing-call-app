import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";


import Typography from "@/components/formatting/Typography";
import FingerPrintIcon from "@/components/icons/FingerPrintIcon";
import SecurityIcon from "@/components/icons/SecurityIcon";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { useRouter } from "expo-router";

const list = [
	{
		title: "Pin",
		subtitle: "Use pin to authorize transactions and account security",
		icon: <SecurityIcon />,
		link: "/(user)/PinSetup",
	},
	{
		title: "Biometrics",
		subtitle: "Use biometrics to authorize transactions and account security",
		icon: <FingerPrintIcon />,
		link: "/(user)/BiometricSetup",
	},
];

const Security = () => {


	// Prompt the user to authenticate


	const handleClick = function (link: string) {
		if (link) {
			router.push(link as any)
		} else {
			// enableBiometrics()
		}
	}
	const router = useRouter();
	return (
		<Wrapper paddingH={0}>
			<View className="flex-1 py-[10px] bg-primary">
				<TopHeader title="Security" routeTo={() => router.back()} />
				<View className="px-4">
					{list.map((subItem, subIndex) => (
						<Pressable key={subIndex} onPress={() => handleClick(subItem.link)} style={styles.infoBox}>
							<View style={{ width: "90%" }}>
								<View style={{ flexDirection: "row", marginBottom: 8, gap: 4, alignItems: "center" }}>
									{/* <Image source={subItem.icon} style={{ width: 24, height: 24 }} /> */}
									{subItem.icon}
									<Typography size={18} numberOfLines={1} weight="600" color={Colors.white.light}>
										{subItem.title}
									</Typography>
								</View>

								<Typography size={16} numberOfLines={1} weight="500" color={Colors.white.dark}>
									{subItem.subtitle}
								</Typography>
							</View>
							<View >
								<Image source={Icons.ArrowRight} />
							</View>
						</Pressable>
					))}
				</View>
			</View>
		</Wrapper>
	);
};

export default Security;

const styles = StyleSheet.create({
	infoBox: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 20,
		borderBottomWidth: 0.3,
		borderBottomColor: "#454545",
		gap: 20,
	},
});
