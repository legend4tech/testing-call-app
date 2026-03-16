import { appData } from '@/data/dummyData';

import React, { useEffect } from 'react';

import { Image, StyleSheet, View } from 'react-native';

import Animated, {

    Easing,

    useAnimatedStyle,

    useSharedValue,

    withRepeat,

    withTiming,

} from 'react-native-reanimated';



interface AnimatedLogoRefreshIndicatorProps {

  refreshing: boolean;

}



const AnimatedLogoRefreshIndicator: React.FC<AnimatedLogoRefreshIndicatorProps> = ({ refreshing }) => {

  const scale = useSharedValue(1);



  useEffect(() => {

    if (refreshing) {

      scale.value = withRepeat(

        withTiming(1.2, {

          duration: 500,

          easing: Easing.inOut(Easing.ease),

        }),

        -1, // Repeat indefinitely

        true // Reverse the animation

      );

    } else {

      scale.value = withTiming(1, { duration: 200 });

    }

  }, [refreshing]);



  const animatedStyle = useAnimatedStyle(() => {

    return {

      transform: [{ scale: scale.value }],

    };

  });



  if (!refreshing) {

    return null;

  }



  return (

    <View style={styles.container}>

      <Animated.View style={[styles.logoContainer, animatedStyle]}>

        <Image

          source={{ uri: appData.appLogo }}

          style={styles.logo}

          resizeMode="contain"

        />

      </Animated.View>

    </View>

  );

};



const styles = StyleSheet.create({

  container: {

    alignItems: 'center',

    justifyContent: 'center',

    paddingTop: 8,

    paddingBottom: 8,

    minHeight: 40,

  },

  logoContainer: {

    width: 30,

    height: 24,

    alignItems: 'center',

    justifyContent: 'center',

  },

  logo: {

    width: 30,

    height: 24,

  },

});



export default AnimatedLogoRefreshIndicator;

