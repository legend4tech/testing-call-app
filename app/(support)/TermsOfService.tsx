import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";

// import ScrollBottomSpace from "@/components/utilities/ScrollBottomSpace";

const termsOfServiceData = [
	{
		question: "Acceptance of Terms",
		answer:
			"By accessing or using the Service, you agree to be bound by these Terms and all applicable laws and regulations. If you are accessing or using the Service on behalf of a company or organization, you represent and warrant that you have the authority to bind such entity to these Terms.",
	},
	{
		question: "User Accounts",
		answer:
			"To access certain features of the Service, you may be required to create a user account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.",
	},
	// Add other terms here...
];

const TermsOfService = () => {
	return (
		<Wrapper>
			<TopHeader title="Terms of Service" otherStyle={{paddingHorizontal:0}}/>

			<ScrollView contentContainerStyle={styles.content}>
				<Typography style={styles.title}>Welcome to OnCall!</Typography>
				<Typography style={styles.updatedDate}>Updated May 25, 2024</Typography>

				<Typography style={styles.paragraph}>
					These Terms of Service ("Terms") govern your access to and use of OnCall and its related services, including but not limited to our website,
					mobile applications, and any other products or services offered by OnCall (collectively referred to as the "Service").
				</Typography>
				<Typography style={styles.paragraph}>
					By accessing or using the Service, you agree to be bound by these Terms. If you do not agree to these Terms, please do not access or use the
					Service.
				</Typography>

				<View style={styles.termsContainer}>
					{termsOfServiceData.map((item, index) => (
						<View key={index} style={styles.termItem}>
							<Typography style={styles.termTitle}>
								{index + 1}. {item.question}
							</Typography>
							<Typography style={styles.termAnswer}>{item.answer}</Typography>
						</View>
					))}
				</View>
				{/* <ScrollBottomSpace /> */}
			</ScrollView>
		</Wrapper>
	);
};

const styles = StyleSheet.create({
	content: {
		marginTop: 20,
		paddingBottom: 50,
	},
	title: {
		fontWeight: "700",
		fontSize: 20,
		lineHeight: 28,
		marginBottom: 16,
	},
	updatedDate: {
		color: "#8f8f8f",
		lineHeight: 22.4,
		marginBottom: 16,
		fontSize: 16,
	},
	paragraph: {
		fontSize: 16,
		lineHeight: 22,
		marginBottom: 16,
	},
	termsContainer: {
		marginTop: 20,
	},
	termItem: {
		marginBottom: 24,
	},
	termTitle: {
		fontSize: 16,
		fontWeight: "600",
		lineHeight: 25,
		marginBottom: 8,
	},
	termAnswer: {
		fontSize: 16,
		fontWeight: "400",
		lineHeight: 22,
	},
});

export default TermsOfService;
