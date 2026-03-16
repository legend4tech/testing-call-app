import React, { useEffect } from 'react';

import { Dimensions, StyleSheet, View } from 'react-native';

import Animated, {

  Easing,

  interpolate,

  useAnimatedStyle,

  useSharedValue,

  withRepeat,

  withTiming,

} from 'react-native-reanimated';



// Get screen width for the shimmering animation translation range

const { width: SCREEN_WIDTH } = Dimensions.get('window');



// --- Reusable Shimmer Placeholder Component ---



/**

 * Reusable Shimmer Placeholder component with the animation logic.

 */

const ShimmerPlaceholder = ({ style }: { style: any }) => {

  const shimmer = useSharedValue(-1);



  // Set up the infinite repeating animation for the shimmer

  useEffect(() => {

    // Standard duration and linear easing for a smooth loop

    shimmer.value = withRepeat(

      withTiming(1, { duration: 1500, easing: Easing.linear }),

      -1, // Repeat indefinitely

      false

    );

  }, []);



  // Define the animated style for the shimmer overlay

  const animatedStyle = useAnimatedStyle(() => {

    // Interpolate the shared value [-1, 1] to translate the shimmer effect across the screen

    const translateX = interpolate(

      shimmer.value,

      [-1, 1],

      [-SCREEN_WIDTH, SCREEN_WIDTH]

    );



    return {

      transform: [{ translateX }],

    };

  });



  return (

    // 'skeleton' provides the base color and 'overflow: hidden'

    <View style={[styles.skeleton, style]}>

      {/* 'shimmer' is the animated gradient-like overlay */}

      <Animated.View style={[styles.shimmer, animatedStyle]} />

    </View>

  );

};



// --- Tab Skeleton Loader Component ---



interface TabSkeletonLoaderType {

    height?: number;

    borderRadius?: number;

    width?: number;

}



export const TabSkeletonLoader = ({

    height = 30,

    borderRadius = 15,

    width = 80,

}: TabSkeletonLoaderType) => {



  return (

    // The main container for the tab item

    <View style={styles.tabContainer}>

      {/* Inner container to mimic the original padding/margin structure */}

      <View style={styles.tabInnerView}>

        {/* Row for content alignment */}

        <View style={styles.contentRow}>

          {/* Text Placeholder */}

          <ShimmerPlaceholder 

            style={{ 

              width: width, 

              height: height, 

              borderRadius: borderRadius,

              // Match the original library's background color here for the base element

              backgroundColor: '#1C1C1C', 

            }} 

          />

        </View>

      </View>

    </View>

  );

};



// --- Stylesheet ---



const styles = StyleSheet.create({

  tabContainer: {

    // Simulating the outer SkeletonPlaceholder border radius/margin

    borderRadius: 12,

    marginRight: 16, // Main tab separator margin

    overflow: 'hidden',

    // We don't apply the base color here since ShimmerPlaceholder handles the color

  },

  tabInnerView: {

    borderRadius: 8,

    paddingHorizontal: 4,

    paddingVertical: 8,

  },

  contentRow: {

    flexDirection: 'row',

    alignItems: 'center',

    columnGap: 2,

    paddingHorizontal: 0,

  },



  // Shimmer Styling (Replicated from previous components)

  skeleton: {

    // Base color matches the original library's background color

    backgroundColor: '#1C1C1C',

    borderRadius: 4, // Default smaller radius for inner placeholders

    overflow: 'hidden',

  },

  shimmer: {

    width: '100%',

    height: '100%',

    // Highlight color that moves across the background (simulates the '#2E2E2E' effect)

    backgroundColor: 'rgba(255, 255, 255, 0.1)',

    position: 'absolute',

  },

});


