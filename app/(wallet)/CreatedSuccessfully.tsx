import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Image, View } from "react-native";

const ProductSuccessful = () => {
	const router = useRouter();
	useEffect(() => {
  const timer = setTimeout(() => {
    router.dismissAll();
    router.push("/(wallet)/Wallet");
  }, 2000);

  // Cleanup: cancel timeout if component unmounts early
  return () => clearTimeout(timer);
}, [router]); // Add router to deps (safe)

	return (
	<Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary flex-col justify-center items-center">
            <Image source={images.successImg} className='mb-[60px] h-[145px] w-[145px]'/>
            <Typography size={24} weight='800' color={Colors.white.light}>Successful</Typography>
            <Typography size={16} weight='500' color={Colors.white.dark} style={{marginTop: 8}}>You have successfully created your wallet.</Typography>
        </View>
	</Wrapper>
	);
};

export default ProductSuccessful;
