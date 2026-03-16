import React from "react";
import { Colors } from "@/constants/Colors";
import { View } from "react-native";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "../ui/CustomBottomSheet";
import Location from "@/assets/svgs/locationDark.svg";
import AddTeamIcon from "@/assets/svgs/add team.svg";

interface AboutTeamProps {
	visible: boolean;
	onClose: () => void;
}

const AboutTeam: React.FC<AboutTeamProps> = ({ visible, onClose }) => {
	return (
		<BottomSheetModal
			visible={visible}
			onClose={onClose}
			snapPoints={["80%"]}
			scrollable={true}
			showCloseButton={true}
			header={
				<Typography size={20} weight="700" style={{ color: Colors.white.light }}>
					About teams
				</Typography>
			}>
			<View className="items-center my-4">
				<AddTeamIcon />
			</View>
			<Typography color={Colors.white.main} size={16} style={{ marginTop: 16 }}>
				Your team is your super power to managing your business efficiently. Team members handle the business responsibilities you have assigned to
				them.
			</Typography>
			<Typography size={16} color={Colors.white.main} style={{ marginTop: 10 }}>
				Some benefits of having a team include:
			</Typography>
			<View className="flex-row gap-x-2" style={{ marginTop: 6 }}>
				<Location />
				<View style={{ flex: 1 }}>
					<Typography size={16} color={Colors.white.main}>
						<Typography size={16} weight="700">
							Product Creation:{" "}
						</Typography>
						Team members can create and manage products in specific locations.
					</Typography>
				</View>
			</View>
			<View className="flex-row gap-x-2" style={{ marginTop: 8 }}>
				<Location />
				<View style={{ flex: 1 }}>
					<Typography size={16} color={Colors.white.main}>
						<Typography weight="700" size={16}>
							Role-based Actions:{" "}
						</Typography>
						Grant access for specific tasks, such as managing customer inquiries or updating business details.
					</Typography>
				</View>
			</View>
		</BottomSheetModal>
	);
};

export default AboutTeam;
