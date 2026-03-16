// import React, { useState } from "react";
// import { View, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
// import { Video, ResizeMode } from "expo-av";
// import icons  from "@/constants/Icons";
// import images  from "@/constants/images";
// import ScrollBottomSpace from "../utilities/ScrollBottomSpace";

// export const videoData = [
// 	{
// 		id: "1",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe,
// 		video: "https://res.cloudinary.com/dd26v0ffw/video/upload/v1727852181/OnCall/-5cb1-443b-ae06-0ce4157a5002_l1matt.mp4",
// 	},
// 	{
// 		id: "2",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe1,
// 		video: "https://notjustdev-dummy.s3.us-east-2.amazonaws.com/vertical-videos/1.mp4",
// 	},
// 	{
// 		id: "3",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe1,
// 		video: "https://notjustdev-dummy.s3.us-east-2.amazonaws.com/vertical-videos/1.mp4",
// 	},
// 	{
// 		id: "4",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe,
// 		video: "https://res.cloudinary.com/dd26v0ffw/video/upload/v1727852181/OnCall/-5cb1-443b-ae06-0ce4157a5002_l1matt.mp4",
// 	},
// 	{
// 		id: "5",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe1,
// 		video: "https://notjustdev-dummy.s3.us-east-2.amazonaws.com/vertical-videos/1.mp4",
// 	},
// 	{
// 		id: "6",
// 		name: "Elijah Moses",
// 		thumbnail: images.shoe1,
// 		video: "https://notjustdev-dummy.s3.us-east-2.amazonaws.com/vertical-videos/1.mp4",
// 	},
// 	// Add more videos here...
// ];

// const VideoPost = () => {
// 	const [selectedVideo, setSelectedVideo] = useState(null);

// 	const renderItem = ({ item }: { item: any }) => (
// 		<TouchableOpacity style={styles.item} onPress={() => setSelectedVideo(item.video)}>
// 			{selectedVideo === item.video ? (
// 				<Video source={{ uri: item.video }} rate={1.0} volume={1.0} isMuted={false} resizeMode={ResizeMode.COVER} shouldPlay style={styles.video} />
// 			) : (
// 				<View style={styles.thumbnailContainer}>
// 					<Image source={item.thumbnail} style={styles.thumbnail} />
// 					<View style={styles.playIconContainer}>
// 						<Image source={icons.videoSquare} style={styles.playIcon} />
// 					</View>
// 				</View>
// 			)}
// 		</TouchableOpacity>
// 	);

// 	return (
// 		<FlatList
// 			data={videoData}
// 			renderItem={renderItem}
// 			keyExtractor={(item) => item.id}
// 			contentContainerStyle={styles.container}
// 			numColumns={3}
// 			scrollEnabled={false}
// 			ListFooterComponent={<ScrollBottomSpace />}
// 		/>
// 	);
// };

// const styles = StyleSheet.create({
// 	container: {
// 		paddingTop: 20,
// 	},
// 	item: {
// 		flex: 1,
// 		margin: 5,
// 		height: 127,
// 		width: 127,
// 		backgroundColor: "#f2f2f2",
// 		overflow: "hidden",
// 	},
// 	thumbnailContainer: {
// 		position: "relative",
// 		width: "100%",
// 		height: "100%",
// 	},
// 	thumbnail: {
// 		width: "100%",
// 		height: "100%",
// 		resizeMode: "cover",
// 	},
// 	playIconContainer: {
// 		position: "absolute",
// 		bottom: "5%",
// 		right: "5%",
// 	},
// 	playIcon: {
// 		width: 30,
// 		height: 30,
// 	},
// 	video: {
// 		width: "100%",
// 		height: "100%",
// 	},
// });

// export default VideoPost;
