import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/Colors';

interface BarVisualizerProps {
  barCount?: number;
  trackRef?: any; // Audio track reference (optional)
  isActive?: boolean;
  height?: number;
  color?: string;
  audioLevel?: number; // Real audio level (0-1) to drive animation
}

const BarVisualizer: React.FC<BarVisualizerProps> = ({
  barCount = 5,
  trackRef,
  isActive = true,
  height = 40,
  color = Colors.white.light,
  audioLevel = 0,
}) => {
  const [barHeights, setBarHeights] = useState<Animated.Value[]>([]);
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize animated values for each bar
  useEffect(() => {
    const heights = Array.from({ length: barCount }, () => new Animated.Value(0.3));
    setBarHeights(heights);
  }, [barCount]);

  // Animate bars based on real audio levels
  useEffect(() => {
    if (!isActive || barHeights.length === 0) {
      // Reset all bars to minimum height
      barHeights.forEach((bar) => {
        bar.setValue(0.2);
      });
      return;
    }

    // If we have a real audio level, use it to drive the animation
    if (audioLevel > 0) {
      // Create variation per bar based on audio level
      const baseLevel = Math.max(0.2, Math.min(1.0, audioLevel));
      
      barHeights.forEach((bar, index) => {
        // Each bar has a slight offset to create a wave effect
        const offset = (index * 0.1) % 0.3;
        // Add some randomness for natural variation
        const variation = 0.1 + Math.random() * 0.2;
        const targetHeight = Math.max(0.2, Math.min(1.0, baseLevel + offset - variation));
        
        Animated.timing(bar, {
          toValue: targetHeight,
          duration: 50, // Fast response to audio changes
          useNativeDriver: true,
        }).start();
      });
    } else {
      // Fallback: animate with random values if no audio level
      const animateBars = () => {
        const animations = barHeights.map((bar, index) => {
          const delay = index * 50;
          const minHeight = 0.2;
          const maxHeight = 0.6;
          const targetHeight = minHeight + Math.random() * (maxHeight - minHeight);

          return Animated.sequence([
            Animated.delay(delay),
            Animated.timing(bar, {
              toValue: targetHeight,
              duration: 150,
              useNativeDriver: true,
            }),
            Animated.timing(bar, {
              toValue: minHeight,
              duration: 150,
              useNativeDriver: true,
            }),
          ]);
        });

        Animated.parallel(animations).start(() => {
          if (isActive && audioLevel === 0) {
            animationRef.current = setTimeout(animateBars, 100);
          }
        });
      };

      animateBars();
    }

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
    };
  }, [isActive, barHeights, barCount, audioLevel]);

  if (barHeights.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, { height }]}>
      {barHeights.map((bar, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              height: bar.interpolate({
                inputRange: [0, 1],
                outputRange: [height * 0.2, height],
              }),
              backgroundColor: color,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    minHeight: 8,
  },
});

export default BarVisualizer;

