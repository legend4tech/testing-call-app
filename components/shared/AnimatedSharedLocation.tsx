/* eslint-disable react-hooks/exhaustive-deps */
import { Colors } from '@/constants/Colors'
import { categories, upSlideLocations } from '@/data/dummyData'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import Typography from '@/components/formatting/Typography'

const AnimatedSharedLocation = () => {
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(1);
    const sharedIndex = useSharedValue(0);
    const [index, setIndex] = useState(0);

    const animateText = () => {
        opacity.value = withTiming(0, { duration: 300 }, (finished) => {
          if (finished) {
            sharedIndex.value = (sharedIndex.value + 1) % categories.length;
            runOnJS(setIndex)(sharedIndex.value);
    
            translateY.value = 10;
            opacity.value = 0;
    
            translateY.value = withTiming(0, {
              duration: 500,
              easing: Easing.out(Easing.ease),
            });
            opacity.value = withTiming(1, { duration: 500 });
          }
        });
      };
    
      useEffect(() => {
        animateText();
    
        const interval = setInterval(() => {
          animateText();
        }, 3000);
        return () => clearInterval(interval);
      }, []);

      const animatedTextStyle = useAnimatedStyle(() => {
        return {
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
        };
      }, []);
      
  return (
    <View>
      <View className="px-3 mt-6">
          <LinearGradient
            style={styles.slideContainer}
            colors={["#1C3127", "#00201C"]}
            start={{ x: 0, y: 1 }}
            end={{ x: 0, y: -0.5 }}
          >
            <Animated.Text
              style={[
                styles.textAnim,
                animatedTextStyle,
                { color: Colors.white.dark },
              ]}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {categories.length > 0 &&
                upSlideLocations.length > 0 &&
                `🚨 Someone just called for ${categories[index % categories.length]?.title} in ${upSlideLocations[index % upSlideLocations.length]}...`}
            </Animated.Text>
          </LinearGradient>
          </View>

          <Typography
            size={12}
            weight="900"
            color="#292929"
            style={{ marginTop: 8, marginHorizontal: 12 }}
          >
            kudi.fm
          </Typography>
    </View>
  )
}

export default AnimatedSharedLocation

const styles = StyleSheet.create({
  slideContainer: {
    minHeight: 40,
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#006C60",
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  textAnim: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Nunito",
    lineHeight: 18,
    textAlign: 'left',
  },
});