import React from "react";
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";




import { useForm } from "react-hook-form";

// import { set } from "zod";
import Trash from "@/assets/svgs/trashdark.svg";
import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import { CopyIcon } from "@/components/icons/CopyIcon";
import { DeleteIcon } from "@/components/icons/DeleteIcon";
import { EditIcon } from "@/components/icons/EditIcon";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import showToast from "@/helpers/utils/showToast";
import { Address, useDeleteAddress, useGetAddresses } from "@/hooks/useAddresses";
import { RootState } from "@/redux/store";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";


const DeliveryAddress = () => {
	const [visible, setVisible] = React.useState(false);
	const [showDeleteModal, setShowDeleteModal] = React.useState(false);
	const [selectedAddressId, setSelectedAddressId] = React.useState<string | null>(null);
	const { userInfo } = useSelector((state: RootState) => state.user)
	const insets = useSafeAreaInsets();

	// Fetch addresses
	const { data: addressesData, isLoading: isLoadingAddresses, refetch: refetchAddresses } = useGetAddresses();
	const addresses = addressesData?.addresses || [];

	// Delete address mutation
	const { mutate: deleteAddress, isPending: isDeletingAddress } = useDeleteAddress();

	const handleDeleteAddress = () => {
		if (!selectedAddressId) {
			setShowDeleteModal(false);
			return;
		}

		deleteAddress(selectedAddressId, {
			onSuccess: () => {
				showToast("success", "Address deleted successfully");
				setShowDeleteModal(false);
				setSelectedAddressId(null);
				refetchAddresses();
			},
			onError: (error: any) => {
				showToast("error", error?.message || "Failed to delete address");
				setShowDeleteModal(false);
			},
		});
	};

	const handleDeletePress = (addressId: string) => {
		setSelectedAddressId(addressId);
		setShowDeleteModal(true);
	};

	const handleEditPress = (address: Address) => {
		router.push({
			pathname: "/SetNewAdress",
			params: {
				name: address.full_name || "",
				phoneNumber: address.phone_number || "",
				state: address.state || "",
				city: address.city || "",
				address: address.address || "",
				addressId: address.id,
			}
		});
	};

	const handleAddressSelect = (address: Address) => {
		// Handle address selection if needed
		setVisible(false);
	};

	// Refetch addresses when modal opens
	React.useEffect(() => {
		if (visible) {
			refetchAddresses();
		}
	}, [visible, refetchAddresses]);

	const {
		control,
		formState: { isValid },
	} = useForm({
		defaultValues: {
			tags: "",
		},
		mode: "onChange",
	});


	return (
		<Wrapper useBottomSafeArea={false}>
			<View className="flex-row justify-between items-center ">

				<TopHeader title="Preferred address" otherStyle={{ paddingHorizontal: 0 }} />
				<View className="flex-row gap-x-6 items-center">
					<Pressable onPress={() => setVisible(true)}>

						<Feather name="info" size={26} color="gray" />
					</Pressable>
					{/* <Security width={10} height={10}/> */}
				</View>
			</View>
			{isLoadingAddresses ? (
				<View className="mt-12 items-center justify-center" style={{ minHeight: 200 }}>
					<ActivityIndicator size="large" color={Colors.white.main} />
					<Typography size={16} color={Colors.gray.medium} style={{ marginTop: 12 }}>
						Loading addresses...
					</Typography>
				</View>
			) : addresses.length === 0 ? (
				<View className="mt-12 items-center justify-center" style={{ minHeight: 200 }}>
					<Typography size={16} color={Colors.gray.medium}>
						No saved addresses yet
					</Typography>
					<Typography size={14} color={Colors.gray.dark} style={{ marginTop: 8 }}>
						Add your first address to get started
					</Typography>
				</View>
			) : (
				<FlatList
					data={addresses}
					keyExtractor={(item) => item.id}
					contentContainerStyle={{ paddingTop: 12, paddingBottom: 20 }}
					renderItem={({ item: address }) => (
						<View className="mt-4 bg-[#141414] p-3 rounded-xl">
							<View className="">
								<View className="flex-row items-center gap-x-2 justify-between">
									<View className="flex-row items-center gap-x-2 flex-1">
										<Typography color="white" size={18} weight="600">
											{address.full_name}
										</Typography>
										{address?.is_default && (
											<View className="bg-[#0B5297] px-2 py-0.5 rounded">
												<Typography size={10} color="white" weight="600">
													Default
												</Typography>
											</View>
										)}
									</View>
								</View>
								<Typography size={16} color={Colors.white.dark} style={{ marginTop: 4 }}>
									{address.phone_number}
								</Typography>
								<Typography size={16} color="white" style={{ flexWrap: 'wrap', marginTop: 8 }}>
									{address.address}
								</Typography>
								<Typography size={16} color="white" style={{ flexWrap: 'wrap', marginTop: 4 }}>
									{address.city}
									{address.city ? ', ' : ''}
									{address.state}
								</Typography>
								<View className="w-full h-[1px] bg-[#292929] my-3" />
							</View>
							<View className="items-end">
								<View className="flex-row gap-x-4 items-center">
									<TouchableOpacity onPress={() => handleDeletePress(address.id)}>
										<Trash />
									</TouchableOpacity>
									<TouchableOpacity>
										<CopyIcon stroke={"#8F8F8F"} />
									</TouchableOpacity>
									<TouchableOpacity onPress={() => handleEditPress(address)}>
										<EditIcon stroke={"#a5a5a5"} />
									</TouchableOpacity>
								</View>
							</View>
						</View>
					)}
				/>
			)}
			<BottomSheetModal
				visible={visible}
				onClose={() => setVisible(false)}
				snapPoints={["70%"]}
				scrollable={true}
				header={
					<Typography size={20} weight="600" style={{ color: Colors.white.main }}>
						Select Address
					</Typography>
				}
				contentContainerStyle={{ paddingHorizontal: 16 }}
			>
				{isLoadingAddresses ? (
					<View className="items-center justify-center" style={{ minHeight: 200, paddingVertical: 40 }}>
						<ActivityIndicator size="large" color={Colors.white.main} />
						<Typography size={16} color={Colors.gray.medium} style={{ marginTop: 12 }}>
							Loading addresses...
						</Typography>
					</View>
				) : addresses.length === 0 ? (
					<View className="items-center justify-center" style={{ minHeight: 200, paddingVertical: 40 }}>
						<Typography size={16} color={Colors.gray.medium}>
							No saved addresses yet
						</Typography>
						<Typography size={14} color={Colors.gray.dark} style={{ marginTop: 8 }}>
							Add your first address to get started
						</Typography>
						<TouchableOpacity
							onPress={() => {
								setVisible(false);
								router.push({
									pathname: "/SetNewAdress",
									params: {
										name: `${userInfo?.first_name || ''} ${userInfo?.last_name || ''}`.trim(),
										phoneNumber: userInfo?.phone_number || "",
										state: userInfo?.state || "",
										city: userInfo?.city || "",
									}
								});
							}}
							className="mt-6 bg-[#0B5297] px-6 py-3 rounded-lg"
						>
							<Typography size={16} weight="600" color="white">
								Add Address
							</Typography>
						</TouchableOpacity>
					</View>
				) : (
					<View style={{ paddingBottom: 20 }}>
						{addresses.map((address) => (
							<TouchableOpacity
								key={address.id}
								onPress={() => handleAddressSelect(address)}
								className="bg-[#141414] p-4 rounded-xl mb-4"
							>
								<View className="flex-row items-center gap-x-2 justify-between mb-2">
									<View className="flex-row items-center gap-x-2 flex-1">
										<Typography color="white" size={18} weight="600">
											{address.full_name}
										</Typography>
										{address.is_default && (
											<View className="bg-[#0B5297] px-2 py-0.5 rounded">
												<Typography size={10} color="white" weight="600">
													Default
												</Typography>
											</View>
										)}
									</View>
								</View>
								<Typography size={16} color={Colors.white.dark} style={{ marginTop: 4 }}>
									{address.phone_number}
								</Typography>
								<Typography size={16} color="white" style={{ flexWrap: 'wrap', marginTop: 8 }}>
									{address.address}
								</Typography>
								<Typography size={16} color="white" style={{ flexWrap: 'wrap', marginTop: 4 }}>
									{address.city}
									{address.city ? ', ' : ''}
									{address.state}
								</Typography>
							</TouchableOpacity>
						))}
					</View>
				)}
			</BottomSheetModal>

			<BlockUserModal
				visible={showDeleteModal}
				onClose={() => {
					setShowDeleteModal(false);
					setSelectedAddressId(null);
				}}
				onCancel={() => {
					setShowDeleteModal(false);
					setSelectedAddressId(null);
				}}
				onBlock={handleDeleteAddress}
				title="Delete Address"
				subTitle1="Are you sure you want to delete this saved location?"
				leftBtnText="Cancel"
				rightBtnText="Delete"
				variant="danger"
				loading={isDeletingAddress}
				svg={<DeleteIcon fill={Colors.white.mediumLight} />}
			/>

			<View className="absolute right-5 left-5" style={{ bottom: insets.bottom, paddingBottom: Platform.OS === "android" ? 4 : 0 }}>
				<AppButton isLoading={false} title="Add a new address" handlePress={() => router.push({
					pathname: "/SetNewAdress",
					params: {
						name: `${userInfo?.first_name || ''} ${userInfo?.last_name || ''}`.trim(),
						phoneNumber: userInfo?.phone_number || "",
						state: userInfo?.state || "",
						city: userInfo?.city || "",
					}
				})} />

			</View>

		</Wrapper>
	);
};

export default DeliveryAddress;

const styles = StyleSheet.create({
	formField: {
		marginVertical: 24,
		gap: 12,
		paddingHorizontal: 16,
	},
	iconLabelContainer: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 4,
	},
	label: {
		marginLeft: 8,
		color: "#fff",
		fontSize: 14,
	},
	input: {
		backgroundColor: "#1c1c1e",
		borderRadius: 8,
		padding: 12,
		color: "#fff",
	},
});
