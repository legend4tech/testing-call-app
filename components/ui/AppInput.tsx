import { Colors } from "@/constants/Colors";

import Icons from "@/constants/Icons";

import React, { useState } from "react";

import { Image, Pressable, StyleProp, TextInput, TextStyle, TouchableOpacity, View } from "react-native";

import Typography from "@/components/formatting/Typography";



interface AppInputProps {

  title?: string;

  inputStyle?: StyleProp<TextStyle>;

  value: string;

  placeholder: string | string[];

  handleChangeText?: (text: string) => void;

  icon?: React.ReactNode;

  otherStyles?: any;

  multiline?: boolean;

  iconAction?: () => void;

  onKeyPress?: () => void;

  editable?: boolean;

  onPress?: () => void;

}



const AppInput = ({

  title,

  value,

  placeholder,

  handleChangeText,

  inputStyle,

  editable = true,

  onKeyPress,

  icon,

  multiline,

  otherStyles,

  iconAction,

  onPress,

  ...props

}: AppInputProps) => {

  const [showPassword, setShowPassword] = useState(false);



  // If editable is false and there's an onPress handler, we render a clickable view

  if (editable === false && onPress) {

    return (

      <Pressable onPress={onPress}>

        <View className={`space-y-2 ${otherStyles}`}>

          <Typography size={16} weight="400" color="#8F8F8F">

            {title}

          </Typography>

          <Pressable onPress={onPress} className="w-full pb-3 border-b-[0.5px] border-gray-900 justify-between flex flex-row items-center">

            <Typography

            

              style={inputStyle}

              color={Colors.white.main}

            >

              {value || (Array.isArray(placeholder) ? placeholder.join(", ") : placeholder ?? "")}

            </Typography>

            {icon && (

              <TouchableOpacity onPress={iconAction}>

                {icon}

                {/* <Image source={icon} className="w-6 h-6" resizeMode="contain" /> */}

              </TouchableOpacity>

            )}

          </Pressable>

        </View>

      </Pressable>

    );

  }



  // Otherwise, we render the normal, editable TextInput

  return (

    <View className={`space-y-2 ${otherStyles}`}>

      <Typography size={16} weight="400" color="#8F8F8F">

        {title}

      </Typography>

      <View className="w-full pb-3 border-b-[0.5px] border-gray-900 focus:border-b-secondary flex flex-row items-center">

        <TextInput

          editable={editable}

          className="flex-1 text-white font-psemibold text-base"

          value={value}

          placeholder={Array.isArray(placeholder) ? placeholder.join(", ") : placeholder ?? ""}

          placeholderTextColor={Colors.white.light}

          onChangeText={handleChangeText}

          secureTextEntry={title === "Password" && !showPassword}

          multiline={multiline}

          onKeyPress={onKeyPress}

          style={inputStyle}

          {...props}

        />

        {title === "Password" && (

          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>

            <Image source={!showPassword ? Icons.eye : Icons.eyeOff} className="w-6 h-6" resizeMode="contain" />

          </TouchableOpacity>

        )}

        {title !== "Password" && icon && (

          <TouchableOpacity onPress={iconAction}>

            {icon}

            {/* <Image source={icon} className="w-6 h-6" resizeMode="contain" /> */}

          </TouchableOpacity>

        )}

      </View>

    </View>

  );

};



export default AppInput;

