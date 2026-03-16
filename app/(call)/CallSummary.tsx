import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { InfoCircleIcon } from "@/components/icons/InfoCircleIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import React, { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
// import LottieView from "lottie-react-native";
import Images from "@/constants/images";
import { useLocalSearchParams } from "expo-router";

// Import Lottie animation - must be at top level for proper bundling
// const loadingAnimation = require("../../assets/lottie/loading-1.json");

// Default dummy data
const defaultCallDetails = {
	startTime: "May 26, 2025 • 11:23",
	stopTime: "May 26, 2025 • 11:23",
	duration: "2m 15s",
	callType: "Outgoing",
	participants: [
		{ name: "Peace logistics", image: Icons.profile },
		{ name: "Catherine's hairven", image: Icons.profile },
		{ name: "Gold", image: Icons.profile },
	],
};

const transcriptMessages = [
	{
		id: 1,
		sender: "Stephanie Sunday",
		message: "Hello I'm Stephanie, Dis you get a chance to review my request? Is it something you can do?",
		time: "11:15 AM",
		image: Icons.profile,
		isCurrentUser: false,
	},
	{
		id: 2,
		sender: "Oma's kitchen",
		senderName: "Nkechi Johnson",
		message:
			"Yes, We can deliver beyond your expectations. I just need to ask a few questions to be able to customize the product to suit your specific needs. Is that okay?",
		time: "11:15 AM",
		image: Icons.profile,
		isCurrentUser: true,
	},
	{
		id: 3,
		sender: "Stephanie Sunday",
		message: "That sounds perfect! I'm really looking forward to working with you.",
		time: "11:16 AM",
		image: Icons.profile,
		isCurrentUser: false,
		blurred: true,
	},
];

const CallSummary = () => {
	const { callDetails: callDetailsParam } = useLocalSearchParams<{ callDetails?: string }>();

	const callDetails = useMemo(() => {
		if (!callDetailsParam) return defaultCallDetails;
		// console.log("callDetailsParam", JSON.stringify(callDetailsParam, null, 2));
		try {
			const parsed = JSON.parse(callDetailsParam);
			// Ensure participants have valid image source
			const participants = (parsed.participants || []).map((p: any) => ({
				name: p.name || "Unknown",
				image: typeof p.image === "object" && p.image?.uri ? p.image : Icons.profile,
			}));
			return {
				startTime: parsed.startTime || defaultCallDetails.startTime,
				stopTime: parsed.stopTime || defaultCallDetails.stopTime,
				duration: parsed.duration || defaultCallDetails.duration,
				callType: parsed.callType || defaultCallDetails.callType,
				participants: participants.length > 0 ? participants : defaultCallDetails.participants,
			};
		} catch {
			return defaultCallDetails;
		}
	}, [callDetailsParam]);

	const [searchTerm, setSearchTerm] = useState("");
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
	const [showAboutSheet, setShowAboutSheet] = useState(false);
	const totalDuration = 125; // 2:05 in seconds

	const handleDownloadTranscript = () => {
		console.log("Download transcript");
	};

	const handleDownloadRecording = () => {
		console.log("Download recording");
	};

	const handleGetPremium = () => {
		console.log("Get premium");
	};

	const togglePlay = () => {
		setIsPlaying(!isPlaying);
		// Simulate audio playback
		if (!isPlaying) {
			const interval = setInterval(() => {
				setCurrentTime((prev) => {
					if (prev >= totalDuration) {
						clearInterval(interval);
						setIsPlaying(false);
						return 0;
					}
					return prev + 1;
				});
			}, 1000);
		}
	};

	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
	};

	return (
		<Wrapper>
			<TopHeader
				title="Call summary"
				actionBtn={
					<TouchableOpacity
						className="w-10 h-10 rounded-full bg-gray-100 flex-row justify-center items-center"
						onPress={() => setShowAboutSheet(true)}>
						<InfoCircleIcon width={20} height={20} color={Colors.white.light} />
					</TouchableOpacity>
				}
			/>

			<ScrollView showsVerticalScrollIndicator={false} className="px-4">
				{/* Call Details Section */}
				<View className="mt-6 mb-6">
					<Typography size={18} weight="600" style={{ color: Colors.white.light, marginBottom: 4 }}>
						Call details
					</Typography>
					<Typography size={16} weight="400" style={{ color: Colors.gray.medium, marginBottom: 20 }}>
						View participants and key information about the call
					</Typography>

					{/* Information Grid - 2 columns */}
					<View className="flex-row flex-wrap justify-between">
						{/* Start Time */}
						<View className="w-[48%] mb-2">
							<View className="flex-row items-center mb-2">
								<View className="w-8 h-8 rounded-full bg-[#2B7FFF33] flex-row justify-center items-center mr-2">
									<Image source={Icons.calendarIcon} className="w-4 h-4" tintColor="#2B7FFF" />
								</View>
								<View className="flex-1">
									<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
										Start
									</Typography>
									<Typography size={14} weight="400" style={{ color: Colors.white.light }}>
										{callDetails.startTime}
									</Typography>
								</View>
							</View>
						</View>

						{/* Stop Time */}
						<View className="w-[48%] mb-2">
							<View className="flex-row items-center mb-2">
								<View className="w-8 h-8 rounded-full bg-[#FF2B2B33] flex-row justify-center items-center mr-2">
									<Image source={Icons.calendarIcon} className="w-4 h-4" tintColor="#FF2B2B" />
								</View>
								<View className="flex-1">
									<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
										Stop
									</Typography>
									<Typography size={14} weight="400" style={{ color: Colors.white.light }}>
										{callDetails.stopTime}
									</Typography>
								</View>
							</View>
						</View>

						{/* Duration */}
						<View className="w-[48%] mb-2">
							<View className="flex-row items-center mb-2">
								<View className="w-8 h-8 rounded-full bg-[#00C95033] flex-row justify-center items-center mr-2">
									<MaterialIcons name="access-time" size={16} color="#00C950" />
								</View>
								<View>
									<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
										Duration
									</Typography>
									<Typography size={14} weight="400" style={{ color: Colors.white.light }}>
										{callDetails.duration}
									</Typography>
								</View>
							</View>
						</View>

						{/* Call Type */}
						<View className="w-[48%] mb-2">
							<View className="flex-row items-center mb-2">
								<View className="w-8 h-8 rounded-full bg-[#AD46FF33] flex-row justify-center items-center mr-2">
									<MaterialIcons name="phone" size={16} color={"#AD46FF"} />
								</View>
								<View>
									<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
										Call Type
									</Typography>
									<Typography size={14} weight="400" style={{ color: Colors.white.light }}>
										{callDetails.callType}
									</Typography>
								</View>
							</View>
						</View>

						{/* Participants - Full Width */}
						<View className="w-full mb-4">
							<View className="flex-row items-center mb-2">
								<View className="w-8 h-8 rounded-full bg-[#FFA02B33] flex-row justify-center items-center mr-2">
									<MaterialIcons name="people" size={16} color="#FFA02B" />
								</View>
								<View className="flex-1">
									<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
										Participants
									</Typography>
									<View className="flex-row items-center flex-wrap">
										{callDetails.participants.map((participant: { name: string; image: any }, index: number) => (
											<View key={index} className="flex-row items-center mr-3 mb-2">
												<Image source={participant.image} className="w-5 h-5 rounded-full mr-1" resizeMode="cover" />
												<Typography size={14} weight="400" style={{ color: Colors.white.light }}>
													{participant.name}
												</Typography>
											</View>
										))}
									</View>
								</View>
							</View>
						</View>
					</View>
				</View>

				{/* Transcript Section */}
				<View className="mb-6">
					<View className="flex-row justify-between items-center mb-4">
						<View className="flex-1">
							<Typography size={18} weight="600" style={{ color: Colors.white.light, marginBottom: 4 }}>
								Transcript
							</Typography>
							<Typography size={16} weight="400" style={{ color: Colors.gray.medium }}>
								Catch up on everything that was said
							</Typography>
						</View>
						<TouchableOpacity onPress={handleDownloadTranscript} className="flex-row items-center ml-4">
							<Image source={Icons.downloadIcon} className="w-5 h-5" />
							<Typography size={12} weight="500" style={{ color: Colors.white.light, marginLeft: 4 }}>
								Download
							</Typography>
						</TouchableOpacity>
					</View>

					{/* Search Bar */}
					<View className="mb-4">
						<MainSearchBar
							placeholder="Search transcript"
							value={searchTerm}
							onSearch={setSearchTerm}
							searchable={true}
							sufixElement={<SearchIcon width={20} height={20} color={Colors.gray.medium} />}
							otherStyle={{ backgroundColor: "#1C1C1C", borderRadius: 12, height: 48 }}
						/>
					</View>

					{/* Transcript Messages - Scrollable */}
					<View style={styles.transcriptContainer}>
						<ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 400 }} nestedScrollEnabled={true}>
							{transcriptMessages.slice(0, 2).map((msg) => (
								<View key={msg.id} className="mb-4" style={[msg.isCurrentUser ? styles.messageRightContainer : styles.messageLeftContainer]}>
									<View style={[styles.messageBubble, msg.isCurrentUser ? styles.messageBubbleRight : styles.messageBubbleLeft]}>
										{/* Name and picture inside message bubble */}
										<View
											className="flex-row items-center mb-1"
											style={msg.isCurrentUser ? { justifyContent: "flex-end" } : { justifyContent: "flex-start" }}>
											{msg.isCurrentUser && (
												<>
													<Image source={msg.image} className="w-6 h-6 rounded-full" />
													<Typography size={16} weight="400" style={{ color: "#6A6A6A", marginRight: 6 }}>
														{msg.sender}
													</Typography>
												</>
											)}
											{!msg.isCurrentUser && (
												<>
													<Image source={msg.image} className="w-6 h-6 rounded-full mr-2" />
													<Typography size={16} weight="400" style={{ color: "#6A6A6A" }}>
														{msg.sender}
													</Typography>
												</>
											)}
										</View>

										{/* Message text */}
										<Typography size={15} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 4 }}>
											{msg.message}
										</Typography>

										{/* Timestamp and additional info */}
										<View
											className="flex-row items-center"
											style={msg.isCurrentUser ? { justifyContent: "flex-end" } : { justifyContent: "flex-start" }}>
											{msg.isCurrentUser && msg.senderName && (
												<>
													<Image source={msg.image} className="w-4 h-4 rounded-full mr-1" />
													<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
														{msg.senderName} • {msg.time}
													</Typography>
												</>
											)}
											{!msg.isCurrentUser && (
												<Typography size={12} weight="400" style={{ color: Colors.gray.medium }}>
													{msg.time}
												</Typography>
											)}
										</View>
									</View>
								</View>
							))}

							{/* Blurred Preview of Locked Content */}
							<View className="mb-4" style={styles.messageLeftContainer}>
								<View style={styles.messageBubble}>
									{/* Name and picture inside message bubble */}
									<View className="flex-row items-center mb-1">
										<Image source={Icons.profile} className="w-6 h-6 rounded-full mr-2" />
										<Typography size={16} weight="400" style={{ color: "#6A6A6A" }}>
											Stephanie Sunday
										</Typography>
									</View>

									{/* Blurred message content */}
									<Typography size={15} weight="400" style={styles.blurredText}>
										That sounds perfect! I&apos;m really looking forward to working with you.
									</Typography>
								</View>
							</View>

							{/* Premium Unlock Section */}
							<View className="items-center mt-6">
								<View className="flex-row items-center mb-3">
									<MaterialIcons name="lock" size={32} color="#FFD700" />
									<MaterialIcons name="star" size={24} color="#FFD700" style={{ marginLeft: -8 }} />
								</View>
								<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 16, textAlign: "center" }}>
									Unlock transcript with the premium power
								</Typography>
								<AppButton title="Get premium" handlePress={handleGetPremium} variant="primary" style={{ width: "100%" }} />
							</View>
						</ScrollView>
					</View>
				</View>

				{/* Recording Section */}
				<View className="mb-8">
					<View className="flex-row justify-between items-center mb-4">
						<View className="flex-1">
							<Typography size={18} weight="600" style={{ color: Colors.white.light, marginBottom: 4 }}>
								Recording
							</Typography>
							<Typography size={16} weight="400" style={{ color: Colors.gray.medium }}>
								Listen back to the full call anytime
							</Typography>
						</View>
						<TouchableOpacity onPress={handleDownloadRecording} className="flex-row items-center ml-4">
							<Image source={Icons.downloadIcon} className="w-5 h-5" />
							<Typography size={12} weight="500" style={{ color: Colors.white.light, marginLeft: 4 }}>
								Download
							</Typography>
						</TouchableOpacity>
					</View>

					{/* Audio Player */}
					<View style={styles.audioPlayerContainer}>
						<TouchableOpacity onPress={togglePlay} style={styles.playButton}>
							<MaterialIcons name={isPlaying ? "pause" : "play-arrow"} size={28} color={Colors.white.light} />
						</TouchableOpacity>

						<View className="flex-1 ml-4">
							{/* Waveform */}
							<View style={styles.waveformContainer}>
								{[14, 20, 16, 24, 18, 22, 16, 20, 14, 18, 22, 16, 24, 20, 16, 22, 18, 20, 16, 24].map((height, index) => (
									<View
										key={index}
										style={[
											styles.waveformBar,
											{
												height: height,
												backgroundColor: index <= (currentTime / totalDuration) * 20 ? "#1288FC" : Colors.gray.medium,
											},
										]}
									/>
								))}
							</View>

							{/* Time and Speed */}
							<View className="flex-row items-center justify-between mt-3">
								<Typography size={13} weight="400" style={{ color: Colors.gray.medium }}>
									{formatTime(currentTime)}
								</Typography>
								<View className="flex-row items-center">
									<Typography size={13} weight="400" style={{ color: Colors.gray.medium, marginRight: 12 }}>
										{playbackSpeed.toFixed(1)}x
									</Typography>
									<Typography size={13} weight="400" style={{ color: Colors.gray.medium }}>
										{formatTime(totalDuration)}
									</Typography>
								</View>
							</View>
						</View>
					</View>
				</View>
			</ScrollView>

			{/* About Call Summary Bottom Sheet */}
			<BottomSheetModal
				visible={showAboutSheet}
				onClose={() => setShowAboutSheet(false)}
				snapPoints={["90%"]}
				scrollable={true}
				header={
					<View className="flex-row justify-between items-center mb-4">
						<Typography size={20} weight="700" style={{ color: Colors.white.light }}>
							About call summary
						</Typography>
						<TouchableOpacity onPress={() => setShowAboutSheet(false)}>
							<MaterialIcons name="close" size={24} color={Colors.white.light} />
						</TouchableOpacity>
					</View>
				}>
				<View className="items-center mb-6">
					<Image source={Images.callLogImg} style={{ width: 273, height: 183 }} resizeMode="contain" />
					{/* <LottieView source={loadingAnimation} autoPlay loop style={{ width: 200, height: 200 }} resizeMode="contain" /> */}
				</View>

				{/* Introductory Text */}
				<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22 }}>
					Call Summary gives you a detailed breakdown of your call, everything you need to review what happened and keep track of important
					conversations.
				</Typography>
				<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 24 }}>
					Here&apos;s what you&apos;ll find:
				</Typography>

				{/* Feature List */}
				<View className="mb-4">
					{/* Call details */}
					<View className="mb-6">
						<View className="flex-row items-start">
							<View>
								<Image source={Icons.chartIcon} style={{ width: 24, height: 24 }} resizeMode="contain" />
							</View>
							<View className="flex-1 ml-4">
								<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
									Call details
								</Typography>
								<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
									View call type, duration, start and end time, and participant info all in one place.
								</Typography>
							</View>
						</View>
					</View>

					{/* Call transcript */}
					<View className="mb-4">
						<View className="flex-row items-start">
							<View>
								<Image source={Icons.noteIcon} style={{ width: 24, height: 24 }} resizeMode="contain" />
							</View>
							<View className="flex-1 ml-4">
								<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
									Call transcript
								</Typography>
								<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
									Read through the text version of your call, perfect for quick reviews or referencing specific points.
								</Typography>
							</View>
						</View>
					</View>

					{/* Call recording */}
					<View className="">
						<View className="flex-row items-start">
							<View>
								<Image source={Icons.categories} style={{ width: 24, height: 24 }} resizeMode="contain" />
							</View>
							<View className="flex-1 ml-4">
								<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
									Call recording
								</Typography>
								<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
									Replay full conversations to revisit key moments or confirm details.
								</Typography>
							</View>
						</View>
					</View>
				</View>

				{/* Premium Access Note */}
				<Typography size={14} weight="400" style={{ color: Colors.white.light, lineHeight: 20, marginBottom: 24 }}>
					Premium users get full access to recordings and complete transcripts.
				</Typography>

				{/* Get Premium Button */}
				<AppButton title="Get premium" handlePress={handleGetPremium} variant="primary" style={{ width: "100%", marginBottom: 20 }} />
			</BottomSheetModal>
		</Wrapper>
	);
};

export default CallSummary;

const styles = StyleSheet.create({
	transcriptContainer: {
		backgroundColor: "#1C1C1C",
		borderRadius: 12,
		padding: 16,
	},
	messageLeftContainer: {
		alignItems: "flex-start",
	},
	messageRightContainer: {
		alignItems: "flex-end",
	},
	messageBubble: {
		backgroundColor: "#2A2A2A",
		padding: 14,
		borderRadius: 12,
		maxWidth: "85%",
		width: "100%",
	},
	messageBubbleLeft: {
		alignSelf: "flex-start",
	},
	messageBubbleRight: {
		alignSelf: "flex-end",
	},
	blurredText: {
		color: Colors.gray.medium,
		lineHeight: 22,
		opacity: 0.2,
	},
	premiumSection: {
		marginTop: 24,
		paddingVertical: 24,
		alignItems: "center",
	},
	lockIconContainer: {
		position: "relative",
		width: 60,
		height: 60,
		justifyContent: "center",
		alignItems: "center",
	},
	audioPlayerContainer: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#1C1C1C",
		borderRadius: 12,
		padding: 16,
	},
	playButton: {
		width: 48,
		height: 48,
		borderRadius: 24,
		backgroundColor: "#2A2A2A",
		justifyContent: "center",
		alignItems: "center",
	},
	waveformContainer: {
		flexDirection: "row",
		alignItems: "center",
		height: 30,
		gap: 2,
	},
	waveformBar: {
		width: 3,
		backgroundColor: Colors.gray.medium,
		borderRadius: 2,
	},
	illustrationContainer: {
		position: "relative",
		width: "100%",
		height: 180,
		alignItems: "center",
		justifyContent: "center",
	},
	illustrationCardLeft: {
		position: "absolute",
		left: 20,
		width: 140,
		height: 140,
		backgroundColor: "#2A2A2A",
		borderRadius: 12,
		padding: 16,
		zIndex: 2,
	},
	illustrationCardRight: {
		position: "absolute",
		right: 20,
		width: 140,
		height: 140,
		backgroundColor: "#2A2A2A",
		borderRadius: 12,
		padding: 16,
		zIndex: 1,
	},
	waveformIllustration: {
		flexDirection: "row",
		alignItems: "flex-end",
		justifyContent: "center",
		height: 40,
		gap: 2,
		marginBottom: 8,
	},
	waveformBarIllustration: {
		width: 3,
		backgroundColor: "#1288FC",
		borderRadius: 2,
	},
	blueIndicator: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: "#1288FC",
		alignSelf: "center",
		marginBottom: 8,
	},
	cursorContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	cursorIcon: {
		marginRight: 4,
	},
	recordingCapsule: {
		backgroundColor: "#1C1C1C",
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 12,
	},
	textLinesContainer: {
		gap: 8,
	},
	textLine: {
		height: 3,
		backgroundColor: Colors.white.light,
		borderRadius: 2,
		width: "100%",
	},
});
