import ActivityIllustration from "@/assets/svgs/actiovityillustration.svg";
import Award from "@/assets/svgs/award.svg";
import AwardsBig from "@/assets/svgs/AWARDS.svg";
import BadgeIcon from "@/assets/svgs/badge icon.svg";
import Center from "@/assets/svgs/center.svg";
import Copy from "@/assets/svgs/copy.svg";
import Divider from "@/assets/svgs/divider.svg";
import Refral from "@/assets/svgs/reg.svg";

import Explorer from "@/assets/svgs/explorer.svg";
import Filled from "@/assets/svgs/FILLED_OUTLINE.svg";
import Gift from "@/assets/svgs/gift-points 1.svg";
import GlobalSearch from "@/assets/svgs/global-search.svg";
import Group2 from "@/assets/svgs/Group-2.svg";
import Info from "@/assets/svgs/info-circle.svg";
import KudiLogo from "@/assets/svgs/kudicall icon.svg";
import NewVendor from "@/assets/svgs/newVendor.svg";
import Ref from "@/assets/svgs/ref.svg";
import Rewards from "@/assets/svgs/rewards icon.svg";
import SearchZoomin from "@/assets/svgs/search-zoom-in.svg";
import ShareLight from "@/assets/svgs/shareLight.svg";
import Strike from "@/assets/svgs/strike.svg";
import StrikeDouble from "@/assets/svgs/strike2.svg";
import Thumbs from "@/assets/svgs/thumbs up.svg";
import UserBadges from "@/assets/svgs/user badges.svg";
import Typography from "@/components/formatting/Typography";
import CircularBackground from "@/components/shared/CircularBackground";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import GradientText from "@/components/ui/GradientText";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { Dimensions, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import * as Progress from "react-native-progress";
const tabs = [
	{ id: 1, label: "Badges", key: "Badges" },
	{ id: 2, label: "KudiPoints", key: "KudiPoints" },
	{ id: 3, label: "Referrals", key: "Referrals" },
];
const ActivityAndRewards = () => {
	const currentProgress = 1 / 5;

	const [visible, setVisible] = useState(false);
	const [strikeVisible, setStrikeVisible] = useState(false);
	const [activityVisible, setActivityVisible] = useState(false);
	const { height } = Dimensions.get("window");
	const renderTabScene = useCallback((tabId: number) => {
		switch (tabId) {
			case 1:
				return (
					<View className="mt-4 flex-1">
						<View className="px-4">
							<Typography size={16}>Store Badges</Typography>
							<Typography color="#454545">1 of 3 unlocked</Typography>
						</View>

						<View className="mt-3">
							<GradientText text="Unlock Fast response" size={14} containerStyle={{ marginTop: 10, paddingHorizontal: 16 }} />
							<Progress.Bar
								progress={currentProgress}
								width={null}
								style={styles.progressBar}
								color={"#006C60"}
								unfilledColor={"#333333"}
								borderWidth={0}
							/>
							<View className="flex-row justify-between px-4">
								<Typography size={16} style={{ marginTop: 5 }}>
									1/5 <Typography color={Colors.white.medium2}>Calls</Typography>
								</Typography>
								<Typography size={16} style={{ marginTop: 5 }}>
									12%
								</Typography>
							</View>
						</View>
						<View className="flex-row flex-wrap gap-x-2 gap-y-2 justify-between  w-full mt-7">
							<View className=" items-center px-4">
								<NewVendor style={{ marginBottom: 6 }} />
								<Typography size={14} weight="600">
									New Vendor
								</Typography>
								<Typography size={12} color="#B5B5B5">
									Standard visibility
								</Typography>
								<Typography size={11} color="#6A6A6A">
									unlocked 11/10/2025
								</Typography>
							</View>
							<View className=" items-center ">
								<BadgeIcon style={{ marginBottom: 6 }} />
								<Typography size={14} weight="600">
									Fast response
								</Typography>
								<Typography size={12} color="#B5B5B5">
									Increase visibility by 10%
								</Typography>
								<Typography size={11} color="#6A6A6A">
									1/5 Calls
								</Typography>
							</View>

							<View className=" items-center ">
								<Image source={Icons.badgeIcon} style={{ width: 59, height: 59, marginBottom: 6 }} />

								<Typography size={14} weight="600">
									Top seller
								</Typography>
								<Typography size={12} color="#B5B5B5">
									Increase visibility by 15%
								</Typography>
							</View>
						</View>

						<View className="mt-7">
							<View className="px-4">
								<Typography size={16}>User Badges</Typography>
								<Typography color="#454545">1 of 3 unlocked</Typography>
							</View>
							<View className="mt-3">
								<GradientText text="Unlock Deal closer" size={14} containerStyle={{ marginTop: 10, paddingHorizontal: 16 }} />
								<Progress.Bar
									progress={currentProgress}
									width={null}
									style={styles.progressBar}
									color={"#006C60"}
									unfilledColor={"#333333"}
									borderWidth={0}
								/>
								<View className="flex-row justify-between px-4">
									<Typography size={16} style={{ marginTop: 5 }}>
										1/5 <Typography color={Colors.white.medium2}>Calls</Typography>
									</Typography>
									<Typography size={16} style={{ marginTop: 5 }}>
										12%
									</Typography>
								</View>
							</View>
							<View className="flex-row gap-x-2 justify-between  w-full mt-7">
								<View className=" items-center px-4">
									<Explorer style={{ marginBottom: 6 }} />

									<Typography size={14} weight="600">
										Explorer
									</Typography>
									<Typography size={12} color="#B5B5B5">
										Standard visibility
									</Typography>
									<Typography size={11} color="#6A6A6A">
										unlocked 11/10/2025
									</Typography>
								</View>
								<View className=" items-center ">
									<Image source={images.deal} style={{ height: 59, width: 59, marginBottom: 6 }} />
									<Typography size={14} weight="600">
										Deal closer
									</Typography>
									<Typography size={12} color="#B5B5B5">
										Increase visibility by 10%
									</Typography>
									<Typography size={11} color="#6A6A6A">
										1/5 Calls
									</Typography>
								</View>

								<View className=" items-center ">
									<Ref style={{ marginBottom: 6 }} />

									<Typography size={14} weight="600">
										Referral boss
									</Typography>
									<Typography size={12} color="#B5B5B5">
										Increase visibility by 15%
									</Typography>
									<Typography size={12} color="#6A6A6A">
										0/20 Referred
									</Typography>
								</View>
							</View>
						</View>
					</View>
				);
			case 2:
				return (
					<View className="mt-4 flex-1 px-4">
						<LinearGradient colors={["#013365", "#031A30"]} className="p-5 " style={{ borderRadius: 7, padding: 10 }}>
							<View className="flex-row items-center gap-x-2">
								<KudiLogo />
								<View className="gap-y-2">
									<Typography color="#8F8F8F" size={15}>
										Total Points Earned
									</Typography>
									<Typography weight="900" size={24} color="#B5B5B5">
										35
									</Typography>
								</View>
							</View>
							<View className="bg-[#8F8F8F] w-full h-[0.3px] my-3" />
							<View className="flex-row justify-between items-center">
								<View>
									<Typography color="#6A6A6A">Referral code</Typography>
									<Typography size={16} color="#B5B5B5">
										stephaniesunday19
									</Typography>
								</View>
								<View className="flex-row items-center gap-x-2">
									<Copy />
									<ShareLight />
								</View>
							</View>
						</LinearGradient>
						<View className="rounded-[12px] mt-4 p-[12px]" style={{ backgroundColor: Colors.background.modal }}>
							<View className="flex-row mb-3 justify-between">
								<Typography size={16} weight="700">
									How to get points
								</Typography>
								<TouchableOpacity>
									<Typography size={14} weight="600" color="#6A6A6A">
										History
									</Typography>
								</TouchableOpacity>{" "}
							</View>
							<View className="flex-row justify-between mt-2 items-center ">
								<View className="mt-2 flex-row items-center gap-x-3">
									<Gift />
									<View>
										<Typography color="#B5B5B5" size={16}>
											Deliver an order
										</Typography>
										<Typography color="#6A6A6A">Deliver a customer’s order to earn</Typography>
									</View>
								</View>

								<Typography size={16} color="#B5B5B5">
									+2
								</Typography>
							</View>
							<View className="flex-row mt-2 justify-between items-center ">
								<View className="mt-2 flex-row items-center gap-x-3">
									<Gift />
									<View>
										<Typography color="#B5B5B5" size={16}>
											Order booking
										</Typography>
										<Typography color="#6A6A6A">Order a product or service to earn</Typography>
									</View>
								</View>

								<Typography size={16} color="#B5B5B5">
									0
								</Typography>
							</View>
							<View className="flex-row mt-2 justify-between items-center ">
								<View className="mt-2 flex-row items-center gap-x-3">
									<Gift />
									<View>
										<Typography color="#B5B5B5" size={16}>
											Referrals
										</Typography>
										<Typography color="#6A6A6A">Invite friends and earn when they book an order</Typography>
									</View>
								</View>

								<Typography size={16} color="#B5B5B5">
									+2
								</Typography>
							</View>
						</View>
					</View>
				);
			case 3:
				return (
					<View className="mt-4 flex-1 px-4">
						<LinearGradient colors={["#013365", "#031A30"]} className="p-5 " style={{ borderRadius: 7, padding: 10 }}>
							<View className="flex-row items-center gap-x-2">
								<View className="gap-y-2">
									<Typography color="#8F8F8F" size={15}>
										Total users referred
									</Typography>
									<Typography weight="800" size={20} color="#B5B5B5">
										3
									</Typography>
								</View>
							</View>
							<View className="bg-[#8F8F8F] w-full h-[0.3px] my-3" />
							<View className="flex-row justify-between items-center">
								<View>
									<Typography color="#6A6A6A">Referral code</Typography>
									<Typography size={16} color="#B5B5B5">
										stephaniesunday19
									</Typography>
								</View>
								<View className="flex-row items-center gap-x-4">
									<Copy />
									<ShareLight />
								</View>
							</View>
						</LinearGradient>
						<View className="flex-row justify-between mt-2 items-center ">
							<View className="mt-2 flex-row items-center gap-x-3">
								<Image source={images.avatar} style={{ height: 40, width: 40 }} />
								<View>
									<Typography color="#B5B5B5" size={16}>
										Stella Ibekwe
									</Typography>
									<Typography color="#6A6A6A">31 April, 2024 13:23</Typography>
								</View>
							</View>

							<Typography size={16} color="#B5B5B5">
								+2
							</Typography>
						</View>
						<View className="flex-row mt-2 justify-between items-center ">
							<View className="mt-2 flex-row items-center gap-x-3">
								<Image source={images.avatar} style={{ height: 40, width: 40 }} />
								<View>
									<Typography color="#B5B5B5" size={16}>
										Stella Ibekwe
									</Typography>
									<Typography color="#6A6A6A">31 April, 2024 13:23</Typography>
								</View>
							</View>

							<Typography size={16} color="#B5B5B5">
								0
							</Typography>
						</View>
						<View className="flex-row mt-2 justify-between items-center ">
							<View className="mt-2 flex-row items-center gap-x-3">
								<Image source={images.avatar} style={{ height: 40, width: 40 }} />
								<View>
									<Typography color="#B5B5B5" size={16}>
										Stella Ibekwe
									</Typography>
									<Typography color="#6A6A6A">31 April, 2024 13:23</Typography>
								</View>
							</View>

							<Typography size={16} color="#B5B5B5">
								+2
							</Typography>
						</View>
					</View>
				);

			default:
				return null;
		}
	}, []);
	return (
		<Wrapper paddingH={0}>
			<View className="flex-row justify-between items-center px-4">
				<TopHeader title="Activity and Rewards" otherStyle={{ paddingHorizontal: 0 }} />
				<Pressable onPress={() => setActivityVisible((prev) => !prev)}>
					<Info />
				</Pressable>
			</View>
			<ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
				<Typography color={Colors.white.medium} style={{ marginTop: 19, paddingHorizontal: 16 }} size={16}>
					Track your strike status and earn rewards as you grow
				</Typography>
				<View className="flex-row justify-between mt-5">
					<Pressable onPress={() => setStrikeVisible(true)} className="flex-row items-center gap-x-2 px-4">
						<Info color={Colors.white.medium2} />

						<Typography weight="700" size={17}>
							Strike tracker
						</Typography>
					</Pressable>
					<TouchableOpacity onPress={() => router.push("/(account)/ActivityHistory")} className="px-4">
						<Typography color={Colors.white.medium2}>History</Typography>
					</TouchableOpacity>
				</View>
				<View className="mt-12">
					<CircularBackground />
					<View className="mx-auto flex-row items-center gap-x-2 mt-4">
						<Thumbs />
						<Typography size={16} weight="600">
							Great Job
						</Typography>
					</View>
					<Typography size={16} style={{ margin: "auto", marginTop: 5 }} color="#8F8F8F" weight="600">
						You’ve got no strikes so far.
					</Typography>
				</View>
				<Pressable onPress={() => setVisible((prev) => !prev)} className="flex-row px-4 items-center gap-x-2 mt-2">
					<Info color={Colors.white.medium2} />

					<Typography weight="700" color="#F7F7F7" size={17}>
						Rewards overview
					</Typography>
				</Pressable>

				<SwipeableTabs
					tabs={tabs}
					renderScene={renderTabScene}
					sceneContainerStyle={{ paddingHorizontal: 0 }}
					tabBarStyle="px-4"
					activeColor={Colors.white.mediumLight}
					inactiveColor="#8F8F8F"
					indicatorColor="#ECECEC"
					getTabHeight={(tabId: number) => {
						switch (tabId) {
							case 1:
								return height * 0.8;
							case 2:
								return height * 0.7;
							case 3:
								return height * 0.7;

							default:
								return "100%";
						}
					}}
					defaultHeight={"100%"}
				/>
			</ScrollView>
			<BottomSheetModal
				scrollable={true}
				header={
					<Typography size={18} style={{ marginLeft: 4 }} color={Colors.white.medium2} weight="700">
						About rewards
					</Typography>
				}
				snapPoints={["80%"]}
				visible={visible}
				onClose={() => setVisible(false)}>
				<View className="mx-auto mb-4">
					<Rewards />
				</View>
				<Typography size={16}>
					At KudiCall, we appreciate your dedication and want to recognize your achievements. Our Rewards program is designed to motivate and
					incentivize you.
				</Typography>
				<View className="mt-4">
					<Typography size={16} style={{ marginTop: 7 }}>
						Earn KudiPoints
					</Typography>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Filled />
						<Typography size={16}> Complete activities on the KudiCall app</Typography>
					</View>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Award />
						<Typography size={16}>Use KudiPoints to unlock badges and enhance your experience</Typography>
					</View>
				</View>
				<View className="mt-4">
					<Typography size={16} style={{ marginTop: 7 }}>
						Unlock Badges
					</Typography>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Award />
						<Typography size={16}> Earn badges based on your referrals, activities, and KudiPoints</Typography>
					</View>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<SearchZoomin />
						<Typography size={16}>Increase your store visibility and priority response from the Kudi team and users</Typography>
					</View>
				</View>
				<View className="mt-4">
					<Typography size={16} style={{ marginTop: 7 }}>
						Referrals
					</Typography>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<UserBadges />
						<Typography size={16}> Refer friends to KudiCall and earn rewards</Typography>
					</View>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Award />
						<Typography size={16}>Track your referrals and unlock exclusive badges</Typography>
					</View>
				</View>
				<View className="mt-4">
					<Typography size={16} style={{ marginTop: 7 }}>
						Benefits
					</Typography>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<GlobalSearch />
						<Typography size={16}> Increase store visibility</Typography>
					</View>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Thumbs />
						<Typography size={16}>Get priority responses from the Kudi team and users</Typography>
					</View>
					<View className="flex-row mt-3 gap-x-2 items-center">
						<Award />
						<Typography size={16}>Showcase your badges and stand out on KudiCall</Typography>
					</View>
				</View>
				<Typography style={{ marginTop: 15, paddingBottom: 100 }} size={16}>
					By participating in our Rewards program, you'll earn KudiPoints, unlock badges, and enjoy exclusive benefits that enhance your KudiCall
					experience.
				</Typography>
			</BottomSheetModal>
			<BottomSheetModal
				scrollable={true}
				header={
					<Typography size={18} style={{ marginLeft: 4 }} color={Colors.white.medium2} weight="700">
						About strikes
					</Typography>
				}
				snapPoints={["60%"]}
				visible={strikeVisible}
				onClose={() => setStrikeVisible(false)}>
				<View className="mx-auto">
					<Strike width={120} height={120} style={{ marginBottom: 12 }} />
				</View>
				<Typography size={16}>We want to always offer value to our users, that is why we introduced Strike. </Typography>
				<Typography size={16}>
					Strike ensures that calls end in orders or meaningful inquiry and prevents users from experiencing spam call.{" "}
				</Typography>

				<Typography style={{ marginTop: 15 }} size={16}>
					Only make genuine calls. Spam or time-wasting calls may earn a strike ; two strikes will suspend your account
				</Typography>
				<View className="flex-row justify-between items-center">
					<View className="items-center">
						<Strike width={25} height={25} />
						<Typography color="#454545">Warning</Typography>
					</View>
					<Divider width={80} height={80} />
					<View className="items-center">
						<StrikeDouble width={40} height={40} />
						<Typography color="#454545">Suspension</Typography>
					</View>
					<Divider width={80} height={80} />
					<View className="items-center">
						<Group2 />
						<Typography color="#454545">Contact </Typography>
						<Typography color="#454545"> support</Typography>
					</View>
				</View>
				<Typography color="#F7F7F7" size={16} style={{ paddingBottom: 100 }} weight="400">
					To avoid suspension, end calls in an order or a meaningful inquiry!
				</Typography>
			</BottomSheetModal>
			<BottomSheetModal
				scrollable={true}
				header={
					<Typography size={18} style={{ marginLeft: 4 }} color={Colors.white.medium2} weight="700">
						About strikes
					</Typography>
				}
				snapPoints={["80%"]}
				visible={activityVisible}
				onClose={() => setActivityVisible(false)}>
				<View className="mx-auto">
					<ActivityIllustration width={140} height={140} style={{ marginBottom: 12 }} />
				</View>
				<Typography size={16}>
					Welcome to your Activity & Rewards hub—track your performance, stay in good standing, and unlock perks as you grow on KudiCall!{" "}
				</Typography>

				<View className="bg-[#F044381A] p-2 mt-6 rounded-lg">
					<Strike width={120} height={120} style={{ marginBottom: 12, margin: "auto" }} />
					<Typography size={18} style={{ textAlign: "center" }} weight="700">
						Strike
					</Typography>

					<Typography size={16}>
						We want every call to be genuine and productive. If you make spam or time-wasting calls, you’ll earn a strike. Two strikes and your
						account is suspended—so keep it real and end each call in an order or meaningful inquiry.
					</Typography>
				</View>
				<View className="bg-[#F0B9381A] p-2 mt-6 rounded-lg">
					<Center width={120} height={120} style={{ marginBottom: 12, margin: "auto" }} />
					<Typography size={18} style={{ textAlign: "center" }} weight="700">
						Badges
					</Typography>
					<Typography size={16}>
						Show off your accomplishments! As you hit milestones—like fast responses, first sales, or top referrals—you’ll earn badges that boost your
						store’s visibility and highlight your expertise to buyers.
					</Typography>
				</View>
				<View className="bg-[#78F0381A] p-2 mt-6 rounded-lg">
					<AwardsBig width={120} height={120} style={{ marginBottom: 12, margin: "auto" }} />
					<Typography size={18} style={{ textAlign: "center" }} weight="700">
						KudiPoints
					</Typography>
					<Typography size={16}>
						Earn points for every valuable action: completing calls, closing deals, daily engagement, and more. Your KudiPoints balance grows with
						each activity—redeem them for exclusive features, discounts, and priority support.
					</Typography>
				</View>
				<View className="bg-[#38F0DE1A] p-2 mt-6 rounded-lg">
					<Refral style={{ margin: "auto", marginBottom: 4 }} />
					<Typography size={18} style={{ textAlign: "center" }} weight="700">
						Referrals
					</Typography>
					<Typography size={16}>
						Share your referral link and watch your community—and your rewards—grow. When friends sign up and make a call, you both earn bonus points
						and unlock special referral badges.
					</Typography>
				</View>
				<Typography size={16} style={{ marginTop: 29, paddingBottom: 100 }}>
					By participating in our Rewards program, you'll earn KudiPoints, unlock badges, and enjoy exclusive benefits that enhance your KudiCall
					experience.
				</Typography>
			</BottomSheetModal>
		</Wrapper>
	);
};

export default ActivityAndRewards;

const styles = StyleSheet.create({
	progressBar: {
		marginTop: 8,
		height: 5,
	},
});
