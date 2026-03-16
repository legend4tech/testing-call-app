import AntDesign from "@expo/vector-icons/AntDesign";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

export interface RightBtnProps {
  otherStyles?: string;
  handlePress?: () => void;
  disable?: boolean;
}
const RightBtn = ({ otherStyles, handlePress }: RightBtnProps) => {
  return (
    <TouchableOpacity
      onPress={handlePress}
      className={`bg-gray-100 flex items-center justify-center w-10 h-10 rounded-full ${otherStyles}`}
      activeOpacity={0.7}
    >
      <AntDesign name="arrow-right" size={24} color="#F8FAFC" />
    </TouchableOpacity>
  );
};

export default RightBtn;

const styles = StyleSheet.create({});
