import { HeartIcon } from '@/components/icons/HeartIcon';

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



const { width: SCREEN_WIDTH } = Dimensions.get('window');



interface ProductCardSkeletonLoaderProps {

  width?: string;

  customHeight?: number;

  index?: number;

  backgroundColor?: string;

  showProfile?: boolean;

}



const ShimmerPlaceholder = ({ style }: { style: any }) => {

  const shimmer = useSharedValue(-1);



  useEffect(() => {

    shimmer.value = withRepeat(

      withTiming(1, { duration: 1500, easing: Easing.linear }),

      -1,

      false

    );

  }, []);



  const animatedStyle = useAnimatedStyle(() => {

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

    <View style={[styles.skeleton, style]}>

      <Animated.View style={[styles.shimmer, animatedStyle]} />

    </View>

  );

};



const ProductCardSkeletonLoader: React.FC<ProductCardSkeletonLoaderProps> = ({

  width,

  customHeight = 173,

  index = 0,

  backgroundColor = '#141414',

  showProfile = true,

}) => {



  

  

  // const containerWidth = width !== undefined ? width : '100%';



  return (

    <View style={[styles.container]} className={`${width ? width : "max-w-[183px]"} w-full h-fit rounded-lg overflow-hidden`}>

      {/* Image Skeleton */}

      <ShimmerPlaceholder style={[styles.imageSkeleton, { height: customHeight || 173}]} />



      {/* Content Skeleton */}

      <View style={[styles.contentContainer, { backgroundColor }]}>

        {/* Title and Heart Icon Row - matches ProductCardWithoutCart layout */}

        <View style={styles.titleRow}>

          <ShimmerPlaceholder style={styles.titleSkeleton} />

          {/* Heart Icon - using actual icon instead of skeleton */}

          {/* Positioned at the end with justifyContent: 'space-between' */}

          <View style={styles.heartContainer}>

            <HeartIcon  width={24} height={25} strokeColor={'#1F1F1F'} />

          </View>

        </View>



        {/* Price Row - combined naira and price loader */}

        <View style={styles.priceRow}>

          <ShimmerPlaceholder style={styles.priceSkeleton} />

        </View>



        {/* Profile Row */}

        {showProfile && (

          <View style={styles.profileRow}>

            <ShimmerPlaceholder style={styles.profileTextSkeleton} />

          </View>

        )}

      </View>

    </View>

  );

};



const styles = StyleSheet.create({

  container: {

    borderRadius: 8,

  

    overflow: 'hidden',

  },

  imageSkeleton: {

    width: '100%',

    backgroundColor: '#1F1F1F',

    borderRadius: 0, // Image doesn't need rounded corners at top level (container handles it)

  },

  contentContainer: {

    padding: 12, // p-3 = 12px - matches ProductCardWithoutCart

    position: 'relative',

  },

  titleRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginBottom: 4, // mb-1 = 4px in Tailwind

  },

  titleSkeleton: {

    flex: 1,

    height: 14,

    borderRadius: 8, // More rounded corners

    marginRight: 8,

  },

  heartContainer: {

    // Container for heart icon to match exact positioning

    width: 24,

    height: 25,

    justifyContent: 'center',

    alignItems: 'center',

  },

  priceRow: {

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 4, // mb-1 = 4px in Tailwind - matches ProductCardWithoutCart

  },

  priceSkeleton: {

    width: 80, // Combined width for naira symbol + price

    height: 18,

    borderRadius: 8, // More rounded corners

  },

  profileRow: {

    flexDirection: 'row',

    alignItems: 'center',

    paddingBottom: 8, // pb-2 = 8px in Tailwind - matches ProductCardWithoutCart

  },

  profileTextSkeleton: {

    width: 100,

    height: 12,

    borderRadius: 8, // More rounded corners

  },

  skeleton: {

    backgroundColor: '#1F1F1F',

    borderRadius: 8, // More rounded corners for all loaders (applies to title, price, profile)

    overflow: 'hidden',

  },

  shimmer: {

    width: '100%',

    height: '100%',

    backgroundColor: 'rgba(255, 255, 255, 0.1)',

    position: 'absolute',

  },

});



export default ProductCardSkeletonLoader;
