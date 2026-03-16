import React, { useEffect, useRef } from 'react';
import { Animated, Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

interface ProfileVisualizerProps {
  image: ImageSourcePropType | { uri: string };
  isActive: boolean;
  type?: 'inComingCall' | 'callInProgress';
}

const ProfileVisualizer: React.FC<ProfileVisualizerProps> = ({ image, isActive, type = 'callInProgress' }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isActive) {
      // Pulse animation
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );

      // Scale animation
      const scaleAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );

      pulseAnimation.start();
      scaleAnimation.start();

      return () => {
        pulseAnimation.stop();
        scaleAnimation.stop();
      };
    } else {
      pulseAnim.setValue(1);
      scaleAnim.setValue(1);
    }
  }, [isActive, pulseAnim, scaleAnim]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.ring,
          {
            transform: [{ scale: pulseAnim }],
            opacity: isActive ? 0.3 : 0,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          styles.ring2,
          {
            transform: [{ scale: pulseAnim }],
            opacity: isActive ? 0.2 : 0,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.imageContainer,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Image source={image} style={styles.image} resizeMode="cover" />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  ring: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#fff',
  },
  ring2: {
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  imageContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#fff',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default ProfileVisualizer;

