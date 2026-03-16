
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
// import FastImage from "@d11/react-native-fast-image";
import React from "react";
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

const faq = [
	{
		question: "How do I register as a vendor?",
		answer:
			"There is no special registration required from vendors, all you need is to go to account, create a store, add products, and you’re a vendor!👍",
	},
	{
		question: "Can I delete an already uploaded video?",
		answer: "Yes, you can. Go to manage my store on the accounts page, click on posts and select the video you wish to delete.",
	},
	{
		question: "How can I upload products to my store?",
		answer: "To upload products, go to 'Store Management' in your account settings. Click on add products, fill the form, and save.",
	},
];

const Index = () => {
	return (
		<Wrapper>
			<TopHeader title="Support" onPress={()=>{}} otherStyle={{paddingHorizontal:0}}/>
			<ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
				<View style={[styles.card, { backgroundColor: "#073665" }]}>
					<View style={styles.cardTextContainer}>
						<Typography style={styles.cardText}>We are always available to take your call</Typography>
						<TouchableOpacity style={styles.supportButton}>
							<Image  source={Icons.supportCallIcon} style={styles.supportButtonImage} />
							<Typography style={styles.supportButtonText}>Call</Typography>
						</TouchableOpacity>
					</View>
					<Image source={{uri:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756478975/support-call_qmcmvi.png"}} style={styles.cardImage} />
				</View>

				<View style={[styles.card, { backgroundColor: "#455A64" }]}>
					<View style={styles.cardTextContainer}>
						<Typography style={styles.cardText}>Send us a message, we will respond as soon as possible</Typography>
						<TouchableOpacity style={styles.supportButton}>
							<Image source={Icons.supportChatIcon} style={styles.supportButtonImage} />
							<Typography style={styles.supportButtonText}>Chat</Typography>
						</TouchableOpacity>
					</View>
					<Image source={{uri:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_400/v1756478966/support-chat_yuil44.png"
}} style={styles.cardImage}/>
				</View>
<View className="relative">
  <View style={[styles.card, { backgroundColor: "#004840" }]}>
    <View style={styles.cardTextContainer}>
      <Typography style={styles.cardText}>
        Contact us via mail, we will be quick to respond
      </Typography>
      <TouchableOpacity style={styles.supportButton}>
        <Image
          source={Icons.supportEmailIcon}
          style={styles.supportButtonImage}
        />
        <Typography style={styles.supportButtonText}>Email</Typography>
      </TouchableOpacity>
    </View>
  </View>

  
  <Image
    source={images.supportblackman}
    style={{
      position: "absolute",
      top: -50, 
      right: -20,
      width: 250,
      height: 210,
      resizeMode: "cover",
      zIndex: 10,
    }}
  />
</View>

				<View style={styles.faqContainer}>
					<Typography style={styles.faqTitle}>FAQ</Typography>
					{faq.map((item, index) => (
						<View key={index}>
							<Typography style={styles.faqQuestion}>{item.question}</Typography>
							<Typography style={styles.faqAnswer}>{item.answer}</Typography>
							{index < faq.length - 1 && <View style={styles.divider} />}
						</View>
					))}
				</View>
			</ScrollView>
		</Wrapper>
	);
};

export default Index;

const styles = StyleSheet.create({
	contentContainer: {
		marginTop: 50,
		paddingBottom: 200,
	},
	card: {
		borderRadius: 20,
		height: 156,
		position: "relative",
		marginBottom: 20,
		overflow: "hidden",
		borderWidth: 1,
		borderColor: "#6A6A6A",
	},
	cardTextContainer: {
		padding: 20,
		width: "65%",
	},
	cardText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#fff",
	},
	supportButton: {
		marginTop: 20,
		flexDirection: "row",
		backgroundColor: Colors.primary.blue,
		paddingVertical: 10,
		paddingHorizontal: 15,
		justifyContent: "center",
		alignItems: "center",
		borderRadius: 50,
		width: 124,
		height: 44,
	},
	supportButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#fff",
		marginLeft: 8,
	},
	supportButtonImage: {
		width: 24,
		height: 24,
	},
	cardImage: {
		position: "absolute",
		bottom: 0,
		right: -20,
		width: 250,
		height: 156,
		resizeMode: "contain",
	},
	faqContainer: {
		marginTop: 20,
	},
	faqTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#b5b5b5",
		marginBottom: 15,
	},
	faqQuestion: {
		fontSize: 18,
		fontWeight: "600",
		marginBottom: 5,
	},
	faqAnswer: {
		fontSize: 16,
		fontWeight: "400",
	},
	divider: {
		height: 1,
		backgroundColor: "#454545",
		marginVertical: 15,
	},
});
