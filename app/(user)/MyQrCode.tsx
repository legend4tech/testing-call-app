import Share from "@/assets/svgs/shareLight.svg";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { RootState } from "@/redux/store";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import { useSelector } from "react-redux";

const MyQrCode = () => {
  const { userInfo } = useSelector((state: RootState) => state.user);
  
  return (
    <Wrapper>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <TopHeader title="My QR code" otherStyle={{paddingHorizontal:0}}/>

        <TouchableOpacity>
          <Share />
        </TouchableOpacity>
      </View>

      <ScrollView>
        <View className="bg-[#141414] mt-20 w-[320px] rounded-xl justify-center m-auto py-9 pb-12">
          <Image
            source={images.qrCode}
            className="h-[193px] w-[210px] mx-auto bg-[#fff] rounded-2xl"
            resizeMode="cover"
          />
          <View className="flex-row mt-8 gap-x-2 items-center justify-center ">
            {userInfo?.profile_image_url ? (
              <Image
                source={{ uri: userInfo?.profile_image_url }}
                className="rounded-full "
              />
            ) : (
              <Ionicons name="person" size={40} color="white" />
            )}
            <View className="justify-center mt-7 ">
              <View>
                <Typography weight="600" size={18} color={Colors.white.main}>
                  {userInfo?.first_name}
                  {"  "}
                  {userInfo?.last_name}
                </Typography>
              </View>
              <Typography
                size={16}
                style={{
                  flexWrap: "wrap",
                  width: 200,
                  lineHeight: 20,
                }}
              >
                {userInfo?.id}
              </Typography>
              <Typography color={Colors.white.dark} size={16}>
                KudiCall user
              </Typography>
            </View>
          </View>
        </View>
        <Typography color="#DC6803" style={{ marginTop: 24 }} size={16}>
          Only share your QR code with people you want to contact you on
          KudiCall{" "}
        </Typography>
      </ScrollView>
    </Wrapper>
  );
};

export default MyQrCode;

const styles = StyleSheet.create({});
