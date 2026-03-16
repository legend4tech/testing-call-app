/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState } from "react";
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

import showToast from "@/helpers/utils/showToast";

import Ionicons from "@expo/vector-icons/Ionicons";

import DateTimePicker from "@react-native-community/datetimepicker";

import useSafeNavigation from "@/hooks/useSafeNavigation";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";

import { useFileUpload } from "@/hooks/useFileUpload";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { fullNameSchema } from "@/helpers/validators/Auth.validator";
import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import Calendar from "@/components/icons/Calendar";
import { ScanIcon } from "@/components/icons/ScanIcon";
import AppModal from "@/components/modals/AppModal";
import Dropdown from "@/components/ui/Dropdown";
import ProfileImage from "@/components/ui/ProfileImage";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { useCall } from "@/contexts/CallContext";
import { parsePhoneNumber } from "@/helpers/utils/utils";
import useAuth from "@/hooks/useAuth";
import { globalProfileImage } from "@/hooks/useImage";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
type Option = {
	value: string;
	label: string;
	[key: string]: any;
};
const StoreProfile = () => {
	const genderOptions = [
		{ label: "Male", value: "Male" },
		{ label: "Female", value: "Female" },

		{ label: "Prefer not to say", value: "PreferNotToSay" },
	];
	// const { updateUser } = useUser();
	const { updateProfile, isUpdatingProfile } = useAuth();
	const [gender, setGender] = useState("");
	const [date, setDate] = useState<Date | null>(null);
	const [show, setShow] = useState(false);
	const [showModal, setShowModal] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);
	const { userInfo } = useSelector((state: RootState) => state.user);
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);

	const router = useRouter();
	const { navigate } = useSafeNavigation();
	const [visible, setVisible] = useState(false);
	const {
		control,
		handleSubmit,
		formState: { isValid },
	} = useForm({
		defaultValues: {
			first_name: userInfo?.first_name || "",
			last_name: userInfo?.last_name || "",
		},
		// resolver: zodResolver(fullNameSchema),
		mode: "onChange",
	});

	const onSubmit = async (datas: { first_name: string; last_name: string }) => {
		const data = { first_name: datas.first_name, last_name: datas.last_name };
		updateProfile(data);
	};
	const onSubmitDate = function (selectedDate?: Date) {
		const dateToUse = selectedDate || date;
		if (!dateToUse) return;

		// Format date as YYYY-MM-DD using local time (not UTC) to avoid timezone issues
		// Using local time methods prevents the date from shifting by 1 day
		const year = dateToUse.getFullYear();
		const month = String(dateToUse.getMonth() + 1).padStart(2, "0"); // getMonth() returns 0-11
		const day = String(dateToUse.getDate()).padStart(2, "0");
		const formattedDate = `${year}-${month}-${day}`;
		const data = { date_of_birth: formattedDate };

		updateProfile(data, {
			onSuccess: () => {
				// Clear the date state so it doesn't show until userInfo is updated
				setDate(null);
				setShow(false);
			},
			onError: () => {
				// Keep the date state if there's an error so user can retry
			},
		});
	};

	// Get user's current date of birth as a Date object for the picker
	const userDateOfBirth = React.useMemo(() => {
		if (!userInfo?.date_of_birth) {
			return new Date(); // Fallback to today if no DOB set
		}
		try {
			const dob = new Date(userInfo.date_of_birth);
			if (isNaN(dob.getTime())) {
				return new Date();
			}
			return dob;
		} catch {
			return new Date();
		}
	}, [userInfo?.date_of_birth]);

	// Format date of birth for display
	const formattedDateOfBirth = React.useMemo(() => {
		if (!userInfo?.date_of_birth) {
			return "Date of birth";
		}
		try {
			const dob = new Date(userInfo.date_of_birth);
			if (isNaN(dob.getTime())) {
				return "Date of birth";
			}
			return dob.toLocaleDateString("en-US", {
				year: "numeric",
				month: "long",
				day: "numeric",
			});
		} catch {
			return "Date of birth";
		}
	}, [userInfo?.date_of_birth]);

	const handleSelect = async (mode: "gallery" | "camera") => {
		try {
			const result = await globalProfileImage(mode);
			if (!result?.canceled && result?.assets && result?.assets?.length > 0) {
				try {
					setShowModal(false);
					setLoading(true);
					const id = (await useFileUpload(result.assets[0])) as string;
					if (!id) return;
					console.log("id", id);
					updateProfile({
						profile_image_id: id,
					});
				} catch (err: Error | any) {
					console.error("Error uploading file:", err);
					showToast("error", err.message || "Failed to upload image");
				} finally {
					setLoading(false);
				}
			} else {
				setShowModal(false);
			}
		} catch (err: Error | any) {
			console.error("Error selecting image:", err);
			showToast("error", err.message || "Failed to select image");
			setShowModal(false);
			setLoading(false);
		}
	};
	const { callActive } = useCall();
	return (
		<Wrapper useTopSafeArea={callActive ? false : true}>
			<View
				style={{
					flexDirection: "row",
					justifyContent: "space-between",
					alignItems: "center",
				}}>
				<TopHeader title="Profile" otherStyle={{ paddingHorizontal: 0 }} />
				<View style={{ flexDirection: "row", alignItems: "center", columnGap: 20 }}>
					<TouchableOpacity onPress={() => navigate("/MyQrCode")}>
						<ScanIcon color={"#DADADA"} />
					</TouchableOpacity>
					<TouchableOpacity>
						<Ionicons name="add-circle-outline" size={27} color={Colors.white.light} />
					</TouchableOpacity>
				</View>
			</View>

			<ScrollView
				contentContainerStyle={{
					flexGrow: 1,
					marginTop: 4,
					paddingBottom: 200,
				}}
				showsVerticalScrollIndicator={false}>
				{isDropdownOpen && (
					<Pressable onPress={() => setIsDropdownOpen(false)} style={[StyleSheet.absoluteFill, { zIndex: 1 }]}>
						<View style={{ flex: 1 }} />
					</Pressable>
				)}
				<View style={[styles.imageContainer]} className="relative overflow-hidden">
					<Pressable onPress={() => setShowModal(true)}>
						<Image source={!userInfo?.profile_image_url ? images.profilePhoto : { uri: userInfo.profile_image_url }} style={styles.profilePic} />
						<Pressable onPress={() => setShowModal(true)} className="absolute top-2 z-[900000px] right-2">
							<Image source={Icons.pictureEditIcon} className="h-8 w-8" tintColor={Colors.gray.medium2} />
						</Pressable>
					</Pressable>
					{loading && (
						<View className="bg-black/45 w-full h-full absolute flex justify-center items-center">
							<ActivityIndicator size="large" color={Colors.white.medium2} />
						</View>
					)}
				</View>
				<View style={styles.form}>
					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => setVisible(true)}
							title="Full name"
							showIcon={false}
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							selectedVal={`${userInfo?.first_name || ""}  ${userInfo?.last_name || ""}`.trim() || "Full name"}
							placeholder="Full name"
						/>

						<AppModal
							onClose={() => setVisible(false)}
							onAction={handleSubmit(onSubmit)}
							rightTitle="Update"
							disabled={!isValid || isUpdatingProfile}
							isLoading={isUpdatingProfile}
							visible={visible}
							animationType="slide"
							title="Update name"
							style={{ paddingVertical: 30 }}>
							<View style={{ paddingBottom: 20 }} className="gap-y-8">
								<FormField control={control} name="first_name" placeholder="First name" />

								<FormField control={control} name="last_name" placeholder="Last name" />
							</View>
						</AppModal>
					</View>
					<View style={styles.formField}>
						<ClickDropdownSheet
							showIcon={false}
							onClick={() =>
								navigate({
									pathname: "/(auth)/phoneNumber/[action]",
									params: {
										action: "edit",
										userNumber: parsePhoneNumber(userInfo?.phone_number).phone_number,
									},
								})
							}
							title="Phone number"
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							selectedVal={parsePhoneNumber(userInfo?.phone_number).phone_number || "Phone number"}
							placeholder="Phone number"
						/>
					</View>

					<View style={styles.formField} className="relative">
						<ClickDropdownSheet
							onClick={() => setShow((prev) => !prev)}
							title="Date of birth"
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							surfixIcon={<Calendar color="#8F8F8F" />}
							selectedVal={formattedDateOfBirth}
							placeholder="Date of birth"
						/>
					</View>

					{show && (
						<View className="relative h-60">
							{Platform.OS === "ios" ? (
								<>
									<DateTimePicker
										value={date || userDateOfBirth}
										mode="date"
										style={{ margin: "auto" }}
										display="spinner"
										themeVariant="dark"
										maximumDate={new Date()}
										minimumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 120))}
										onChange={(event, selectedDate) => {
											if (selectedDate) {
												setDate(selectedDate);
											}
											if (event.type === "set" && selectedDate) {
												setDate(selectedDate);
											}
										}}
									/>
									<Pressable onPress={() => onSubmitDate()} className="absolute bottom-0 right-1/2 translate-x-[50%]">
										{isUpdatingProfile ? (
											<ActivityIndicator size="small" color={Colors.white.dark} />
										) : (
											<Typography weight="600" size={20}>
												Select
											</Typography>
										)}
									</Pressable>
								</>
							) : (
								<DateTimePicker
									value={date || userDateOfBirth}
									mode="date"
									display="default"
									themeVariant="dark"
									maximumDate={new Date()}
									minimumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 120))}
									onChange={(event, selectedDate) => {
										// Close picker on Android whether OK or Cancel is pressed
										if (Platform.OS === "android") {
											setShow(false);
										}
										// Only update date if user pressed OK (event.type === 'set')
										if (event.type === "set" && selectedDate) {
											setDate(selectedDate);
											// Call onSubmitDate with the selectedDate directly to ensure it's used
											onSubmitDate(selectedDate);
										}
									}}
								/>
							)}
						</View>
					)}

					<Dropdown
						title="Gender"
						weight="600"
						otherStyles="mb-6 bg-[#141414] rounded-full"
						isOpen={isDropdownOpen}
						setIsOpen={setIsDropdownOpen}
						options={genderOptions}
						type="edit"
						placeholder={userInfo?.gender as string}
						bgStyle="#141414"
						placeholderColor="#fff"
						// handleSelect={(e) => setGender(e)}
					/>

					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => navigate("/(user)/UpdateEmail")}
							title="Email address"
							showIcon={false}
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							selectedVal={userInfo?.email ? String(userInfo.email) : "Email address"}
							placeholder="Email address"
						/>
					</View>
					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => {}}
							title="User ID"
							showIcon={false}
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							selectedVal={userInfo?.id ? String(userInfo.id) : "User ID"}
							placeholder="User ID"
						/>
					</View>
					<View style={styles.formField}>
						<ClickDropdownSheet
							onClick={() => {}}
							showIcon={false}
							title="Blocked contact"
							titleColor={Colors.gray.medium}
							bgColor={Colors.background.modal}
							selectedVal="0"
							placeholder="Blocked contact"
						/>
					</View>
				</View>
				{/* <UserGallery /> */}
				<ProfileImage showModal={showModal} setShowModal={setShowModal} handleSelect={handleSelect} />
			</ScrollView>
		</Wrapper>
	);
};

export default StoreProfile;

const styles = StyleSheet.create({
	imageContainer: {
		alignItems: "center",
		marginTop: 30,
		marginBottom: 16,
	},
	profilePic: {
		width: 140,
		height: 140,
		borderRadius: 70,
		// position: "absolute",
		// bottom: -60,
		alignItems: "center",
	},
	cameraIcon: {
		position: "absolute",
		right: "33%",
		bottom: 50,
	},
	form: {
		flex: 1,
		marginTop: 60,
	},
	formField: {
		marginBottom: 24,
		zIndex: 999,
	},
	iconLabelContainer: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 4,
		gap: 8,
	},
});
