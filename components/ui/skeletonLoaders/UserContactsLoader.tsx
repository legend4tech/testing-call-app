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



interface UserContactsLoaderProps {

  count?: number;

  showBorder?: boolean;

}



const ShimmerPlaceholder = ({ style }: { style: any }) => {

  const shimmer = useSharedValue(-1);



  useEffect(() => {

    shimmer.value = withRepeat(

      withTiming(1, { duration: 1500, easing: Easing.linear }),

      -1,

      false

    );

  }, [shimmer]);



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



const ContactSkeletonItem = ({ showBorder }: { showBorder: boolean }) => {

  return (

    <View style={styles.contactItem}>

      <View style={styles.contactContent}>

        {/* Avatar Circle */}

        <ShimmerPlaceholder style={styles.avatarSkeleton} />



        {/* Name and content area */}

        <View style={styles.contentArea}>

          <ShimmerPlaceholder style={styles.nameSkeleton} />

        </View>



        {/* Action icons area */}

        <View style={styles.actionsArea}>

          <ShimmerPlaceholder style={styles.iconSkeleton} />

          <ShimmerPlaceholder style={[styles.iconSkeleton, { marginLeft: 24 }]} />

        </View>

      </View>



      {/* Border separator */}

      {showBorder && <View style={styles.separator} />}

    </View>

  );

};



const UserContactsLoader: React.FC<UserContactsLoaderProps> = ({

  count = 8,

  showBorder = true,

}) => {

  return (

    <View style={styles.container}>

      {Array.from({ length: count }).map((_, index) => (

        <ContactSkeletonItem

          key={`skeleton-${index}`}

          showBorder={showBorder && index !== count - 1}

        />

      ))}

    </View>

  );

};



const styles = StyleSheet.create({

  container: {

    paddingVertical: 8,

  },

  contactItem: {

    marginBottom: 8,

  },

  contactContent: {

    flexDirection: 'row',

    alignItems: 'center',

  },

  avatarSkeleton: {

    width: 50,

    height: 50,

    borderRadius: 25,

    backgroundColor: '#1F1F1F',

    marginRight: 12,

  },

  contentArea: {

    flex: 1,

    justifyContent: 'center',

  },

  nameSkeleton: {

    width: '60%',

    height: 16,

    borderRadius: 8,

    backgroundColor: '#1F1F1F',

  },

  actionsArea: {

    flexDirection: 'row',

    alignItems: 'center',

  },

  iconSkeleton: {

    width: 24,

    height: 24,

    borderRadius: 12,

    backgroundColor: '#1F1F1F',

  },

  separator: {

    height: 0.5,

    backgroundColor: '#3A3A3A',

    marginLeft: 62, // 50px avatar + 12px margin

    marginTop: 12,

  },

  skeleton: {

    backgroundColor: '#1F1F1F',

    borderRadius: 8,

    overflow: 'hidden',

  },

  shimmer: {

    width: '100%',

    height: '100%',

    backgroundColor: 'rgba(255, 255, 255, 0.1)',

    position: 'absolute',

  },

});



export default UserContactsLoader;
