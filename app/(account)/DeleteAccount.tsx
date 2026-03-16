// import AppButton from "@/components/ui/AppButton";

import AppButton from "@/components/buttons/AppButton";

import Typography from "@/components/formatting/Typography";

import TopHeader from "@/components/ui/TopHeader";

import UnOrderedList from "@/components/ui/UnOrderedList";



// import UnOrderedList from "@/components/ui/UnOrderedList";

import Wrapper from "@/components/ui/Wrapper";

import { Colors } from "@/constants/Colors";





import { router } from "expo-router";

import React from "react";

import { StyleSheet, View } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";



const warnings = ["Your account will be deleted  from KudiCall", "Your message and transaction history deleted", "This action cannot be undone"];



const DeleteAccount = () => {

		const insets = useSafeAreaInsets();

	



	return (

		<Wrapper paddingH={0} useBottomSafeArea={false}>

			<View className="flex-1 py-[10px] bg-primary">

				<TopHeader title="Delete my account" />

			<View style={{ flex: 1, marginTop: 40, paddingHorizontal: 16 }}>

				<Typography color={Colors.error} size={20} weight="700">

					Warning

				</Typography>



				<View style={{ marginTop: 20 }}>

					<UnOrderedList items={warnings} />

				</View>

			</View>



			</View>

			<View className="px-4 absolute right-5 left-5" style={{bottom:insets.bottom}} >

				<AppButton

					title="I want to delete my account"

					

					variant="danger"

					handlePress={() => router.push("/(account)/ConfirmDeleteAccount")}

				/>

			</View>

		</Wrapper>

	);

};



export default DeleteAccount;



const styles = StyleSheet.create({});
