import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Kyc = () => {
	 useEffect(() => {
	const timeout = setTimeout(() => {
	  router.push('/(account)/CreateStore'); // Navigate after delay
	}, 1000); 

	return () => clearTimeout(timeout); 
  }, []);
	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: Colors.primary.main }}>
			<TopHeader title="Verify your identity" />
			<View className="flex-1 mt-4">
				<Image source={images.kycImg} style={{ width: "100%", height: 162 }} resizeMode="cover" />
				<Typography size={16} weight="500" color={Colors.white.light} style={{ marginTop: 20, marginBottom: 10, paddingHorizontal: 16 }}>
					To ensure a safe and secure experience for all our users, we require storees to complete a simple Know Your Customer (KYC) process. This
					helps us verify your identity, protecting both you and your clients.
				</Typography>
			</View>
			<AppButton
				handlePress={() => router.push("/(account)/CreateStore")}
				title="Verify my identity"
				style={{ marginHorizontal: 16, marginBottom: 10 }}
			/>
		</SafeAreaView>
	);
};

export default Kyc;

const styles = StyleSheet.create({});
