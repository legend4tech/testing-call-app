import AppTabs from "@/components/ui/AppTabs";
import BankTF from "@/components/ui/funding/BankTF";
import DebitCard from "@/components/ui/funding/DebitCard";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import SavedCard from "@/components/wallets/SavedCard";
import { Colors } from "@/constants/Colors";
import useGetSavedCrads from "@/hooks/wallet/useGetSavedCrads";
import React, { useCallback, useRef, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

const tabs = [
	{ id: 1, label: "Bank transfer", key: "transfer" },
	// { id: 2, label: "Online Payment", key: "Payment" },
	{ id: 3, label: "Credit/Debit card", key: "card" },
];


const tabList = [
	{ label: "Bank transfer", value: 1, },
	// { label: "Online Payment", value: 2, },
	{ label: "Credit/Debit card", value: 3, },
];


const Fund = () => {
	const [active, setActive] = useState(1)
	const { data: savedCards } = useGetSavedCrads()



	// Automatically scroll when keyboard shows on tab 3
	// useEffect(() => {
	// 	const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
	// 		if (active === 3 && scrollViewRef.current) {
	// 			setTimeout(() => {
	// 				// Scroll down to show focused input above keyboard
	// 				scrollViewRef.current?.scrollTo?.({ 
	// 					y: 250, 
	// 					animated: true 
	// 				});
	// 			}, 100);
	// 		}
	// 	});

	// 	return () => {
	// 		showSubscription.remove();
	// 	};
	// }, [active]);

	const renderTabScene = useCallback((tabId: number) => {
		switch (tabId) {
			case 1:
				return (
					<View className="flex-1">
						<BankTF />
					</View>
				);
			case 2:
				return (
					<View className="flex-1">
						{/* <OnlinePayment /> */}
					</View>
				);
			case 3:
				return (
					<KeyboardAwareScrollView 
			
						style={{ flex: 1 }}
						contentContainerStyle={{ flexGrow: 1, paddingBottom: 400 }}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
						extraKeyboardSpace={50}
						bottomOffset={100}
						enabled={true}
					>
						<DebitCard />
						{savedCards?.data?.map((item: any, index: number) => (
							<View key={index}>
								<SavedCard item={item} showDeleteIcon={false} isLast={index === savedCards?.data?.length - 1} />
							</View>
						))}
					</KeyboardAwareScrollView>
				);
		

			default:
				return null;
		}
	}, [savedCards]);
	const { height } = Dimensions.get("window")
	return (
		<Wrapper paddingH={0}>
			<TopHeader title="Receive money" />

			{/* <ScrollView className="my-4" style={{ flex: 1, paddingBottom: 100 }}> */}


			{/* <AppTabs tabList={tabList} selectedTab={selectedTab} setSelectedTab={setSelectedTab} /> */}


			{/* {
					selectedTab === 1
						? <BankTF />
						: selectedTab === 2
							? <OnlinePayment />
							: <DebitCard />
				} */}
			<View className="px-0" style={{ flexGrow: 1 }}>
				<SwipeableTabs
					tabs={tabs}
					activeTab={active}  // 🔥 control TabView
					onTabChange={(tabId) => setActive(tabId)} // 🔥 sync state
					customTab={
						<ScrollView className='pb-2'>
							<AppTabs tabList={tabList} selectedTab={active} contentContainerStyle={{ paddingHorizontal: 6 }} setSelectedTab={(val) => setActive(val)} />
						</ScrollView>
					}
					tabStyle={true}
					renderScene={renderTabScene}

					tabBarStyle="0"
					sceneContainerStyle={{
						paddingHorizontal: 0, paddingBottom: 0,
						marginBottom: 0
					}}
					activeColor={Colors.white.mediumLight}
					inactiveColor="#8F8F8F"
					indicatorColor="#ECECEC"
					getTabHeight={(tabId: number) => {
						switch (tabId) {
							case 1:
							case 2:
								return height;
							default:
								return height; // Use full height for tab 3 to allow proper scrolling
						}
					}}
					defaultHeight={height}
				/>
			</View>
			{/* </ScrollView> */}
		</Wrapper>
	);
};

export default Fund;

const styles = StyleSheet.create({});
