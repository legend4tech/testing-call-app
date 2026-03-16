import { Colors } from "@/constants/Colors";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import Typography from "@/components/formatting/Typography";

interface ControlledTimePickerProps {
	value: Date;
	onChange: (date: Date) => void;
}

export default function ControlledTimePicker({ value, onChange }: ControlledTimePickerProps) {
	const [show, setShow] = useState(false);
	const slideAnim = useRef(new Animated.Value(300)).current;

	useEffect(() => {
		if (show) {
			Animated.spring(slideAnim, {
				toValue: 0,
				useNativeDriver: true,
			}).start();
		} else {
			slideAnim.setValue(300);
		}
	}, [show]);

	const handleChange = (event: any, selectedTime?: Date) => {
		if (Platform.OS === "android") {
			if (event.type === "set" && selectedTime) {
				onChange(selectedTime);
			}
			setShow(false);
		} else {
			if (selectedTime) {
				onChange(selectedTime);
			}
		}
	};

	const hours = value.getHours();
	const ampm = hours >= 12 ? "PM" : "AM";
	const formattedTime = value.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});

	return (
		<View>
			<View style={styles.container}>
				<TouchableOpacity style={styles.timeBox} onPress={() => setShow(true)}>
					<Typography color={Colors.white.main} style={styles.timeText}>
						{`${formattedTime}  ${Platform.OS === "ios" ? ampm : ""}`}
					</Typography>
				</TouchableOpacity>

				{show && Platform.OS === "ios" && (
					<Modal transparent>
						<Pressable style={styles.modalBackground} onPress={() => setShow(false)}>
							<View style={StyleSheet.absoluteFillObject} />
						</Pressable>

						<Animated.View className="items-center" style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
							<DateTimePicker value={value} mode="time" display="spinner" themeVariant="dark" onChange={handleChange} />
						</Animated.View>
					</Modal>
				)}

				{show && Platform.OS === "android" && <DateTimePicker value={value} mode="time" display="clock" onChange={handleChange} />}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
	},
	timeBox: {
		borderRadius: 8,
	},
	timeText: {
		color: "white",
		fontSize: 16,
	},
	modalBackground: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.5)",
	},
	modalContent: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		backgroundColor: Colors.primary.main,
		padding: 20,
		borderTopLeftRadius: 12,
		borderTopRightRadius: 12,
	},
});
