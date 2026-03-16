// import React, { useMemo } from "react";
// import { View, Switch, StyleSheet, Platform } from "react-native";
// import Typography from "@/components/formatting/Typography";
// import { Colors } from "@/constants/Colors";

// interface ToggleSwitchProps {
// 	label?: string;
// 	value: boolean;
// 	onValueChange: (value: boolean) => void;
// }

// // Stable color constants
// const TRACK_COLOR_FALSE = "#303030";
// const TRACK_COLOR_TRUE = "#E7F3FF";
// const THUMB_COLOR_FALSE = "#3E3E3E";
// const THUMB_COLOR_TRUE = Colors.primary.blue;

// const ToggleSwitch = ({ label, value, onValueChange }: ToggleSwitchProps) => {
// 	// Ensure value is always a boolean
// 	const switchValue = Boolean(value);

// 	// Memoize track color to prevent recreation on every render
// 	const trackColor = useMemo(
// 		() => ({
// 			false: TRACK_COLOR_FALSE,
// 			true: TRACK_COLOR_TRUE,
// 		}),
// 		[]
// 	);

// 	// Always explicitly set thumb color - never let it be undefined
// 	// This prevents iOS from showing default white color
// 	// Use useMemo to ensure stable reference and prevent rendering issues
// 	const thumbColor = useMemo(() => {
// 		const color = switchValue ? THUMB_COLOR_TRUE : THUMB_COLOR_FALSE;
// 		// Always return a valid color string - never undefined
// 		return color || THUMB_COLOR_FALSE;
// 	}, [switchValue]);

// 	return (
// 		<View style={styles.switchContainer}>
// 			{label && (
// 				<Typography size={16} weight="400" color="#858D9D">
// 					{label}
// 				</Typography>
// 			)}

// 			<Switch
// 				trackColor={trackColor}
// 				thumbColor={String(thumbColor || THUMB_COLOR_FALSE)}
// 				ios_backgroundColor={TRACK_COLOR_FALSE}
// 				onValueChange={onValueChange}
// 				value={switchValue}
// 				style={styles.switch}
// 			/>
// 		</View>
// 	);
// };

// const styles = StyleSheet.create({
// 	switchContainer: {
// 		flexDirection: "row",
// 		alignItems: "center",
// 		gap: 10,
// 	},
// 	switch: {
// 		// Ensure stable rendering on both platforms
// 		...(Platform.OS === "android" &&
// 			{
// 				// Android-specific optimizations
// 			}),
// 	},
// });

// export default ToggleSwitch;





import React, { useEffect, useRef } from "react";
import { TouchableOpacity, Animated, StyleSheet, View } from "react-native";
import { Colors } from "@/constants/Colors";
import Typography from "@/components/formatting/Typography";

interface ToggleSwitchProps {
  label?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

const ToggleSwitch = ({ label, value, onValueChange }: ToggleSwitchProps) => {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value, animatedValue]);

  const thumbPosition = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  const trackBackgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#303030', '#E7F3FF'], // OFF: #303030, ON: #E7F3FF
  });

  const thumbBackgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#3E3E3E', Colors.primary.blue], // OFF: #3E3E3E, ON: #1288FC
  });

  return (
    <View style={styles.switchContainer}>
      {label && (
        <Typography size={16} weight="400" color="#858D9D">
          {label}
        </Typography>
      )}
      <TouchableOpacity onPress={() => onValueChange(!value)} activeOpacity={0.8}>
        <Animated.View style={[styles.track, { backgroundColor: trackBackgroundColor }]}>
          <Animated.View 
            style={[
              styles.thumb, 
              { 
                backgroundColor: thumbBackgroundColor,
                transform: [{ translateX: thumbPosition }] 
              }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  track: {
    width: 51,
    height: 31,
    borderRadius: 16,
    justifyContent: 'center',
  },
  thumb: {
    width: 27,
    height: 27,
    borderRadius: 13.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
});

export default ToggleSwitch;