import images from "@/constants/images";

import React, { useEffect, useRef, useState } from "react";

import { Dimensions, Image, StyleSheet, View } from "react-native";

import MapView, { Marker } from "react-native-maps";

const customMapStyle = [
	{
		elementType: "geometry",

		stylers: [{ color: "#0E0E0E" }],
	},
];

interface MapScreenProps {
	latitude?: number | null;

	longitude?: number | null;
}

const MapScreen: React.FC<MapScreenProps> = ({ latitude, longitude }) => {
	const mapRef = useRef<MapView>(null);

	const [region, setRegion] = useState({
		latitude: latitude ?? 37.78825,

		longitude: longitude ?? -122.4324,

		latitudeDelta: 0.0922,

		longitudeDelta: 0.0421,
	});

	useEffect(() => {
		if (latitude && longitude) {
			const newRegion = {
				latitude,

				longitude,

				latitudeDelta: 0.01,

				longitudeDelta: 0.01,
			};

			setRegion(newRegion);

			mapRef.current?.animateToRegion(newRegion, 1000);
		}
	}, [latitude, longitude]);

	return (
		<View style={styles.container} className="h-full flex-1">
			<MapView ref={mapRef} style={styles.map} customMapStyle={customMapStyle} region={region} showsUserLocation>
				<Marker coordinate={{ latitude: region.latitude, longitude: region.longitude }}>
					<Image style={styles.markerImage} source={images.profilePhoto} />
				</Marker>
			</MapView>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},

	map: {
		width: Dimensions.get("window").width,

		height: "100%",
	},

	markerImage: {
		width: 50,

		height: 50,

		borderRadius: 25,

		borderColor: "#1288FC",

		borderWidth: 2,
	},
});

export default MapScreen;
