import { StyleSheet, View } from 'react-native'
import React from 'react'
import Animated, {
    interpolate,
    useAnimatedStyle,
    type SharedValue,
  } from "react-native-reanimated";
  import { Colors } from '@/constants/Colors';
  import Ionicons from '@expo/vector-icons/Ionicons';

const SwipeActionReply = ({ progress }: { progress: SharedValue<number> }) => {
    const animatedStyle = useAnimatedStyle(() => ({
      opacity: interpolate(progress.value, [0, 0.5, 1], [0, 0.8, 1]),
      transform: [
        { scale: interpolate(progress.value, [0, 0.5, 1], [0.3, 0.8, 1]) },
        { translateX: interpolate(progress.value, [0, 1], [-10, 0]) },
        { rotate: `${interpolate(progress.value, [0, 1], [-15, 0])}deg` },
      ],
    }));
  
    return (
      <Animated.View style={[styles.swipeActionContainer, animatedStyle]}>
        <View style={styles.swipeAction}>
          <Ionicons name="arrow-back" size={26} color={Colors.gray.medium || "#8F8F8F"} />
        </View>
      </Animated.View>
    );
  };

export default SwipeActionReply

const styles = StyleSheet.create({
    swipeActionContainer: {
        width: 120, // Increased width to position arrow far from message
        justifyContent: "center",
        alignItems: "flex-start",
        paddingLeft: 16, // Add padding to position arrow further left
        paddingRight: 0,
        marginLeft: 0,
        marginRight: 0,
      },
      swipeAction: {
        width: 32,
        height: "100%",
        justifyContent: "center",
        alignItems: "flex-start",
      },
}
    
)