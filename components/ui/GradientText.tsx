import MaskedView from '@react-native-masked-view/masked-view';

import { LinearGradient } from 'expo-linear-gradient';

import React from 'react';

import { ColorValue, StyleProp, View, ViewStyle } from 'react-native';

import Typography from '@/components/formatting/Typography';



type GradientTextProps = {

  text: string;

  size?:number

containerStyle?: StyleProp<ViewStyle>;

  weight?:"normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900" | undefined

  colors?: string[]; 

};



const GradientText = ({ text, colors,size,weight,containerStyle }: GradientTextProps) => {

 

  const defaultColors: readonly [ColorValue, ColorValue] = ['#00B4A0', '#00695C'];



  // Check if colors prop is provided and has at least two elements.

  const gradientColors = (colors && colors.length >= 2) ? colors : defaultColors;



  return (

    <View style={containerStyle}>

      <MaskedView

        maskElement={

          <Typography

            style={{

              color: 'black',

            }}

            size={size}

            weight={weight }

          >

            {text}

          </Typography>

        }

      >

        <LinearGradient

          colors={gradientColors as readonly [ColorValue, ColorValue, ...ColorValue[]]}

          start={{ x: 0.5, y: 0 }}

          end={{ x: 0.5, y: 1 }}

        >

          <Typography

            style={{

             

              opacity: 0,

            }}

             weight={weight }

            size={size}

          >

            {text}

          </Typography>

        </LinearGradient>

      </MaskedView>

    </View>

  );

};



export default GradientText;


