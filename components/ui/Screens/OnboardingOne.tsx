import ZoomingImage from '@/components/animate/ZoomingImage';

import GradientBackground from '@/components/bgElement/GradientBackground';

import Typography from '@/components/formatting/Typography';

import images from '@/constants/images';

import { useVideoPlayer, VideoView } from 'expo-video';

import React, { memo, useMemo } from 'react';

import { Image, StyleSheet, View } from 'react-native';



const OnboardingOne = memo(() => {

    const videoSource = useMemo(() => require('../../../assets/videos/mancall.mp4'), []);

  

    const player = useVideoPlayer(videoSource, (player) => {

        player.loop = true;

        player.volume = 0;

        player.play();

    });



    const gradientProps = useMemo(() => ({

        locations: [0.5781, 0.7283, 0.9861] as [number, number, ...number[]],

        colors: ["#0e0e0e", "#1f1f1f", "rgba(18, 18, 18, 0)"] as [string, string, ...string[]]

    }), []);



    return (

        <View style={styles.container}>

            <View style={styles.imageContainer}>

                <ZoomingImage source={images.onboardingImg}/>

                <VideoView 

                    nativeControls={false} 

                    style={styles.video} 

                    player={player} 

                    allowsFullscreen={false} 

                    allowsPictureInPicture={false} 

                />

            </View>

            <GradientBackground 

                style={styles.gradient} 

                locations={gradientProps.locations} 

                colors={gradientProps.colors}

            >

                <View style={styles.contentContainer}>

                    <Image 

                        style={styles.logo} 

                        source={images.icons} 

                        resizeMode="contain" 

                    />

                    <View style={styles.textContainer}>

                        <Typography weight="700" size={24}>

                            Connect, Negotiate, Transact

                        </Typography> 

                        <Typography 

                            style={styles.description} 

                            color="#8F8F8F" 

                            size={18} 

                            weight="400"

                        >

                            Buy and sell by connecting with verified service providers directly over calls.

                        </Typography>

                    </View>

                </View>

            </GradientBackground>

        </View>

    );

});



OnboardingOne.displayName = 'OnboardingOne';



export default OnboardingOne;



const styles = StyleSheet.create({

    container: {

        height: '100%',

        flex: 1,

    },

    imageContainer: {

        position: 'relative',

        width: '100%',

        height: '60%',

    },

    video: {

        width: 170,

        height: 200, 

        borderRadius: 20,

        position: 'absolute',

        top: '10%',

        right: 16,

    }, 

    gradient: {

        height: "60%",

        position: "absolute",

        width: "100%",

        bottom: 0,

        paddingHorizontal: 8,

    },

    contentContainer: {

        marginTop: 100,

    },

    logo: {

        width: 296,

        height: 80,

        alignSelf: 'center',

    },

    textContainer: {

        marginTop: 80,

        paddingHorizontal: 12,

    },

    description: {

        marginTop: 10,

    },

});
