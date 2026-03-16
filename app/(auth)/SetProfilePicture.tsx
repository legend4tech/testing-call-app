import Typography from "@/components/formatting/Typography";
import GradientText from "@/components/ui/GradientText";
import ProfileImage from "@/components/ui/ProfileImage";
import Wrapper from "@/components/ui/Wrapper";
import icons from "@/constants/Icons";
import { UserType } from "@/helpers/types/types";
import showToast from "@/helpers/utils/showToast";
import { getData } from "@/helpers/utils/storage";
import useAuth from "@/hooks/useAuth";
import { globalProfileImage } from "@/hooks/useImage";

import { RootState } from "@/redux/store";
import * as ImageManipulator from 'expo-image-manipulator';
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";

const SetProfilePicture = () => {
	const [showModal, setShowModal] = useState<boolean>(false);
	const [pin, setPin] = useState("");
	const [userdata, setUserData] = useState<UserType | undefined>();
	
	const {uploadData,isUploading}=useAuth()
const userPreferdLocation = useSelector((state:RootState)=>state.user.userLocation)
const data = {
	first_name:userdata?.first_name,
	last_name:userdata?.last_name,
	transaction_pin:pin,
	gender:userdata?.gender,
	country:userPreferdLocation?.country,
	state:userPreferdLocation?.state,
	city:userPreferdLocation?.city,
	date_of_birth: userdata?.date_of_birth
  ? new Date(userdata.date_of_birth).toISOString().split("T")[0]
  : ""
}


useEffect(() => {
  const fetchData = async () => {
    const data = await getData('signup_data');
    const userPin = await getData('user_pin');
	setPin(userPin as string)
setUserData(data as UserType);
  };
  fetchData();
}, []);

	const handleSelect = async (mode: "gallery" | "camera") => {
  try {
    const result = await globalProfileImage(mode);
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      const compressedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 800 } }], // Resize width to 800px while maintaining aspect ratio
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG } // 70% quality
      );
	  setShowModal(false);
      uploadData({
        userPayload: data,       
        compressedImage: compressedImage,   
      });
    }
  } catch (err: any) {
    showToast("error", err.message);
  }
};
const handleSkip = function(){
	  uploadData({
        userPayload: data,       
           compressedImage: undefined,   
      });
}
    
	return (
		<Wrapper>
			<View className="w-full h-full px-3 py-4">
				<Pressable onPress={handleSkip}  disabled={isUploading}>
					<View className="ml-auto">

					<GradientText text="Skip" colors={["#1288FC","#0B5297"]} size={18} weight="700"/>
					</View>
				</Pressable>
				<View className="flex-1 items-center mt-12">
					<Typography weight="800" color="#b5b5b5" size={24}>Set Profile Picture</Typography>
					{isUploading ? (
						<ActivityIndicator className="flex-1" size="large" color="#0b5297" />
					) : (
						<TouchableOpacity onPress={() => setShowModal(true)} activeOpacity={0.7}>
							<View style={{ width: 180, height: 180, borderRadius: 100, backgroundColor: "#1C1C1C", justifyContent: "center", alignItems: "center", marginTop: 120,}}>
								<Image resizeMode="contain" className="w-[56px] h-[56px]" source={icons.galleryAdd} />
							</View>
						</TouchableOpacity>
					)}
				</View>
				<ProfileImage showModal={showModal} handleSelect={handleSelect} setShowModal={setShowModal} />
			</View>
		</Wrapper>
	);
};

export default SetProfilePicture;
