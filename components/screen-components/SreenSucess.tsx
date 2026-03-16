import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import React from "react";
import { Image, StyleSheet, View } from "react-native";
import AppButton from "../buttons/AppButton";
import Typography from '@/components/formatting/Typography';
import Wrapper from "../ui/Wrapper";



// import Center from "../utilities/Center";


const SreenSucess = ({message,onPress,btnText}:{ message: string,onPress:()=>void ,btnText:string}) => {
  	return (
		<Wrapper>
            <View style={[{ flex: 1, alignItems: "center", justifyContent: "center" }]}>


				<View style={{ alignItems: "center", marginBottom:39}}>
					<Image source={images.successImg} style={{ width: 145, height: 145, marginBottom: 50 }} />
					<Typography size={24} weight="800" color={Colors.white.dark}>
						Successful
					</Typography>
					<Typography size={16} weight="500" color={Colors.white.dark} style={{marginTop:9}}>
						{message}
					</Typography>
				</View>

            </View>
			{onPress && <AppButton title={btnText} handlePress={onPress}/>}
		</Wrapper>
	);
}
export default SreenSucess

const styles = StyleSheet.create({})
