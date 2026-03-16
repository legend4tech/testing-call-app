import Icons from '@/constants/Icons';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Wrapper from './Wrapper';

const CustomSplashScreen = () => {
//   const text = 'KudiCall';

//   const showParticles = useSharedValue(true);
//   const animationDone = useSharedValue(false);

//   const logoScale = useSharedValue(0);
//   const logoTranslateX = useSharedValue(0);
//   const logoTranslateY = useSharedValue(30);
//   const taglineOpacity = useSharedValue(0);
//   const particleRotation = useSharedValue(0);
//   const animatedOpacities = text.split('').map(() => useSharedValue(0));
//   const animatedTranslationsX = text.split('').map(() => useSharedValue(100));

//   const logoStyle = useAnimatedStyle(() => ({
//     transform: [
//         { scale: logoScale.value },
//         { translateX: logoTranslateX.value },
//         { translateY: logoTranslateY.value },
//     ],
//    }));

// const taglineStyle = useAnimatedStyle(() => ({
//   opacity: taglineOpacity.value,
// }));

// const particleStyle = useAnimatedStyle(() => ({
//   opacity: showParticles.value ? 1 : 0,
//   transform: [
//     {
//       rotate: `${particleRotation.value}deg`,
//     },
//   ],
// }));

// useEffect(() => {
//   logoScale.value = withTiming(1, { duration: 1000 });

//   particleRotation.value = withRepeat(
//     withTiming(360, { duration: 3000 }),
//     -1,
//     false
//   );

//   setTimeout(() => {
//   logoTranslateX.value = withTiming(-95, { duration: 800 });
//   logoTranslateY.value = withTiming(50, { duration: 800 }, () => {
//     particleRotation.value = 0;
//     showParticles.value = false;
//   });
// }, 2000);

//   setTimeout(() => {
//     text.split('').forEach((_, index) => {
//       animatedOpacities[index].value = withDelay(
//         index * 150,
//         withTiming(1, { duration: 500 })
//       );
//       animatedTranslationsX[index].value = withDelay(
//         index * 100,
//         withTiming(0, { duration: 500 })
//       );
//     });
//   }, 2800);

//   setTimeout(() => {
//   taglineOpacity.value = withTiming(1, { duration: 800 }, () => {
//     animationDone.value = true;
//   });
// }, 3500);
// }, []);

  return (
    <Wrapper>
        <View className='flex-1 justify-center items-center'>
          <Image source={Icons.horizontalLogo} className='w-[80%] h-[12%]' resizeMode='contain'/>

            {/* <Animated.View style={[logoStyle, { position: 'relative' }]}>
                <Image source={images.logo} resizeMode="cover" className="w-[52px] h-12 object-cover"/>

                <Animated.View style={[styles.particleContainer, particleStyle]}>
                    {['#f00', '#0f0', '#00f', '#ff0'].map((color, index) => (
                        <View key={index} style={[styles.particle, {backgroundColor: color, top: index % 2 === 0 ? -10 : 10, left: index < 2 ? -10 : 10,},]}/>
                    ))}
                </Animated.View>
            </Animated.View>

            <View style={[styles.container,]}>
                {text.split('').map((char, index) => {
                    const animatedStyle = useAnimatedStyle(() => ({
                    opacity: animatedOpacities[index].value,
                    transform: [
                        { translateX: animatedTranslationsX[index].value },
                    ],}));
                    return (
                        <Animated.Text key={index} style={[styles.letter, animatedStyle]}>{char}</Animated.Text>
                ); })}
            </View>

            <Animated.View className="flex-row justify-end text-right w-[61%] -mt-2.5" style={taglineStyle}>
                <Typography style={{ textAlign: 'left' }} size={16} weight="600" color={Colors.white.dark}>Say it. Get it</Typography>
            </Animated.View> */}
        </View>
    </Wrapper>
  );
};

export default CustomSplashScreen;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 68
  },
  letter: {
    fontSize: 47,
    fontWeight: 'bold',
    color: '#fff',
  },
  particleContainer: {
    position: 'absolute',
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  particle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
  },
});
