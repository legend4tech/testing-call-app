import { Colors } from "@/constants/Colors";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Typography from '@/components/formatting/Typography';

interface BtnProps {
  title: string |  React.ReactNode;
  handlePress?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  variant?: "primary" | "secondary" | "danger";
  style?: ViewStyle;
  height?: number;
}

const AppButton = ({
  title,
  handlePress,
  disabled,
  isLoading,
  variant = "primary",
  style,
  height = 59,
}: BtnProps) => {
  // Gradient colors per variant
  let currentcolors: [string, string, ...string[]];
  const textColor: string = disabled
    ? Colors.gray.dark
    : Colors.white.main;

  const shadowColor =
    variant === "danger"
      ? "#B42318"
      : variant === "secondary"
      ? "#444"
      : "#1288FC";

  switch (variant) {
    case "primary":
      currentcolors = disabled
        ? ["#6A6A6A", "#6A6A6A"]
        : ["#1288FC", "#0B5297"];
      break;
    case "secondary":
      currentcolors =disabled? ["#373737", "#373737"]:["#454545","#292929"];
      break;
    case "danger":
      currentcolors = disabled
        ? ["#6A6A6A", "#454545"]
        : ["#F97066", "#B42318"];
      break;
    default:
      currentcolors = ["#1288FC", "#0B5297"];
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.6}
      style={style}
    >
      {/* Shadow + button container */}
      <View
        style={[
          {
            height,
            borderRadius: 50,
            shadowColor,
          },
        ]}
      >
        <LinearGradient
          colors={currentcolors}
          locations={[0.15, 0.8596]}
          style={[
            styles.gradientBackground,
            {
              height,
              borderRadius: 50,
              borderColor: "rgba(255, 255, 255, 0.05)", // soft outline
              borderWidth: 0.5,
            },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white.main} />
          ) : (
            <Typography size={16} weight="600" color={textColor}>
              {title}
            </Typography>
          )}
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gradientBackground: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  }
});

export default AppButton;
