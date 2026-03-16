import Cuate from "@/assets/svgs/cuate.svg";
import AboutExtraAndCompliment from "@/components/bottomsheet/AboutExtraAndCompliment";
import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import BlockUserModal from "@/components/modals/BlockUserModal";
import MainSearchBar from "@/components/ui/MainSearchBar";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { formatTimeandDate } from "@/helpers/utils/utils";
import { useStore } from "@/hooks/store/useStore";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, Image, TouchableOpacity, View } from "react-native";

const Groups = () => {
	const goBack = () => router.back();
	const [groupItemId, setGroupItemId] = useState("");
	const [groupInfo, setGroupInfo] = useState(false);

	const [showDeleteModal, setShowDeleteModal] = useState(false);

	const { storeGroups, deleteGroupItem, isDeletingGroupItem } = useStore();

	const handleNavigation = (item: any) => {
		router.push({
			pathname: "/(product)/NewExtraGroup",
			params: {
				group: JSON.stringify(item),
			},
		});
	};
	const handleDelete = function (id: string) {
		deleteGroupItem(id);
	};
	const renderItem = function ({ item }: any) {
		return (
			<View key={item.id} className="h-[145px] bg-black-800 mb-4 p-3 rounded-xl  flex-col justify-center">
				<Typography size={18} weight="500" color={Colors.white.light}>
					{item?.name}
				</Typography>
				<Typography size={14} weight="400" color={Colors.gray.medium2} style={{ marginVertical: 4 }}>
					Select your {item?.refer} {item?.name}
				</Typography>
				<Typography size={14} weight="400" color={Colors.white.dark}>
					{item?.items?.length} items
				</Typography>
				<View className="bg-gray-900 h-[0.3px] my-2" />
				<View className="flex-row justify-between items-end">
					<Typography size={14} weight="400" color={Colors.gray.medium2}>
						{formatTimeandDate(item.updated_at)}
					</Typography>
					<View className="flex-row items-center">
						<TouchableOpacity onPress={() => handleNavigation(item)} className="mr-7">
							<Image source={Icons.editIcon} className="h-6 w-6 opacity-80" />
						</TouchableOpacity>
						<TouchableOpacity
							onPress={() => {
								setShowDeleteModal(true);
								setGroupItemId(item.id);
							}}>
							<Image source={Icons.trash} className="h-6 w-6 opacity-70" />
						</TouchableOpacity>
					</View>
				</View>
			</View>
		);
	};

	return (
		<Wrapper>
			<View className="h-full w-full py-[10px] flex-1 bg-primary">
				<View className="flex-row justify-between items-center mb-6">
					<View className="flex-row items-center">
						<BackButton handlePress={goBack} otherStyles="width: 10%" />
						<Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>
							Groups
						</Typography>
					</View>
					<TouchableOpacity onPress={() => setGroupInfo(true)} className="h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center">
						<Feather name="info" size={22} color={Colors.white.light} style={{ transform: [{ rotate: "180deg" }] }} />
					</TouchableOpacity>
				</View>

				<MainSearchBar placeholder="Search group" searchable={true} />

				<View className="mt-5">
					<FlatList
						data={storeGroups?.data?.groups}
						renderItem={renderItem}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={{ paddingBottom: 200 }}
					/>
				</View>

				<AboutExtraAndCompliment
					paddingVertical={60}
					image={<Cuate />}
					snapPoints={["60%"]}
					onClose={() => setGroupInfo(false)}
					marginVertical={-30}
					visible={groupInfo}
					title={"About Groups"}
					subTitle="A group is a way to organize items; Proteins (Beef, Chicken), Vegetables (Tomatoes, Onions), Drinks (Coke, Yoghurt)."
					subTitle2="Groups let you organize related products. A group named `Drinks` will have items such as Sprite, Ribena, Smirnoff, and Coke."
					subTitle3="You can assign one item to multiple groups if needed. For example, Smirnoff can be in both `Drinks` and `Alcoholic Drinks` groups"
					subTitle4="Later, you’ll choose if the group is a complementary (free) or extra (paid) option in a product."
					// image={images.kudifoodg1} imgHeight={255} height={695} imgWidth={233}
					actionsBtn={
						<View className="h-[76px] mb-6 px-3">
							<AppButton isLoading={false} title="Create group" height={48} />
						</View>
					}
				/>

				<BlockUserModal
					isLodingLeftButton={isDeletingGroupItem}
					onCancel={() => {
						if (groupItemId) {
							handleDelete(groupItemId);
						}
					}}
					visible={showDeleteModal}
					title="Delete group"
					showClosBtn={true}
					img={Icons.trash}
					onBlock={() => setShowDeleteModal(false)}
					onClose={() => setShowDeleteModal(false)}
					subTitle1="Deleting this group will remove it from your store permanently. If you plan to reuse later, consider removing this group from the products they are linked to"
					subTitle2="Are you sure you want to delete this group?"
					leftBtnText="Delete "
					rightBtnText="Keep group"
					variant={"primary"}
				/>
			</View>
			<AppButton handlePress={() => router.push("/(product)/NewExtraGroup")} isLoading={false} title="New group" />
		</Wrapper>
	);
};

export default Groups;
