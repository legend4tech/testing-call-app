import { Colors } from "@/constants/Colors";

import { router } from "expo-router";

import React from "react";

import { TouchableOpacity, View } from "react-native";

import Typography from "@/components/formatting/Typography";

import { BottomSheetModal } from "./CustomBottomSheet";



type StoreMenuPopupProps = {

  onClose?: () => void;

  data: any;

  visible: boolean;

};



export const StoreMenuPopup: React.FC<StoreMenuPopupProps> = ({ onClose, data, visible }) => {

  return (

    <BottomSheetModal

      visible={visible}

      onClose={onClose || (() => {})}

      snapPoints={["25%"]}

      backdropOpacity={0.5}

    >

      <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>

        {data.map((item: any, index: number) => (

          <View key={item.id}>

            <TouchableOpacity

              onPress={() => {

                onClose?.();

                router.push(item.url);

              }}

              style={{ paddingVertical: 16 }}

            >

              <Typography color={Colors.white.light} weight="500" size={16}>

                {item.label}

              </Typography>

            </TouchableOpacity>

            {index < data.length - 1 && (

              <View className="bg-gray-900 w-full h-[0.5px]" style={{ marginLeft: 0 }} />

            )}

          </View>

        ))}

      </View>

    </BottomSheetModal>

  );

};


