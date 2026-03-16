import { Colors } from "@/constants/Colors";

import React from "react";

import { TouchableOpacity, View } from "react-native";

import Typography from "@/components/formatting/Typography";



type MenuPopupProps = {

  onClose: () => void;

  onBlockUser: () => void;

  top?: number

};



export const MenuPopup: React.FC<MenuPopupProps> = ({ onClose, onBlockUser, top = 48 }) => {

  return (

    <View className="absolute bg-black-800 w-[200px] rounded-xl border border-gray-100 py-3 px-4 right-3 z-50" style={{ top }}>

        <TouchableOpacity onPress={() => {onBlockUser(); onClose(); }}>

            <Typography color={Colors.white.light} weight="500" size={16}>Block user</Typography>

        </TouchableOpacity>

    </View>

  );

};

