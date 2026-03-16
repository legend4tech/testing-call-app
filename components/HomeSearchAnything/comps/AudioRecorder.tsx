import { Colors } from '@/constants/Colors';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';


interface AudioRecorderWaveProps {
  volume?: number;
  isActive?: boolean;
}

const BAR_WIDTH = 3.5; // Increased from 2 to 3.5 for thicker bars like WhatsApp
const UPDATE_INTERVAL = 80; // Optimized interval to reduce lag while maintaining smoothness
const CONTAINER_PADDING = 8; // Account for paddingHorizontal: 4 on both sides
const BAR_GAP = 2.5; // Increased gap for better spacing
const BASE_HEIGHT = 20; // Increased from 12 to 20 for taller bars like WhatsApp

const AudioRecorderWave = React.memo(({ volume = 0, isActive = true }: AudioRecorderWaveProps) => {
  const [waveformData, setWaveformData] = useState<{ id: number; scale: number }[]>([]);
  const [maxBars, setMaxBars] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);
  const barIdCounter = useRef<number>(0);
  const animationValues = useRef<Map<number, Animated.Value>>(new Map()).current;
  const animatedBarIds = useRef<Set<number>>(new Set()); // Track which bars have been animated
  const volumeRef = useRef<number>(volume); // Store volume in ref to avoid interval restarts
  const maxBarsRef = useRef<number>(0); // Store maxBars in ref to avoid interval restarts

  // Update refs when props change (without restarting interval)
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    maxBarsRef.current = maxBars;
  }, [maxBars]);

  // Calculate max bars that can fit in the container
  useEffect(() => {
    if (containerWidth > 0) {
      const availableWidth = containerWidth - CONTAINER_PADDING;
      // Account for gaps between bars: (n-1) gaps for n bars
      const barsCanFit = Math.floor((availableWidth + BAR_GAP) / (BAR_WIDTH + BAR_GAP));
      const calculatedMaxBars = Math.max(1, barsCanFit); // Ensure at least 1 bar
      setMaxBars(calculatedMaxBars);
      maxBarsRef.current = calculatedMaxBars; // Update ref immediately
    }
  }, [containerWidth]);

  // Reset waveform when recording starts/stops
  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Reset all state when becoming inactive
      setWaveformData([]);
      animationValues.clear();
      animatedBarIds.current.clear(); // Clear animated bar tracking
      barIdCounter.current = 0;
      return;
    }

    // Only start interval if it doesn't already exist (prevents restart on every render)
    if (intervalRef.current) {
      return; // Interval already running, don't restart
    }

    // Start continuous update when active - generate initial bars immediately for visual feedback
    setWaveformData(prevData => {
      // If we're starting fresh, generate more initial bars for smoother appearance
      if (prevData.length === 0) {
        const initialBars = Array.from({ length: 20 }, () => ({
          id: barIdCounter.current++,
          scale: 0.3 + Math.random() * 0.5 // More variation in initial bars
        }));
        return initialBars;
      }
      return prevData;
    });

    intervalRef.current = setInterval(() => {
      setWaveformData(prevData => {
        // Create more realistic volume variations with better scaling
        // Use refs to get current values without causing interval restart
        const currentVolume = volumeRef.current;
        const currentMaxBars = maxBarsRef.current;
        
        let scaleValue;
        if (currentVolume > 0.05) {
          // Use actual volume with better amplification for more dynamic range
          scaleValue = Math.min(2.0, 0.3 + (currentVolume * 4)); // Increased max scale and better amplification
        } else {
          // Generate realistic idle variations when no volume - more variation
          scaleValue = 0.2 + Math.random() * 0.4; // More variation for idle state
        }

        const newBar = {
          id: barIdCounter.current++,
          scale: scaleValue
        };

        // Add new bar to the end (right side)
        const newData = [...prevData, newBar];

        // Remove old bars if we exceed container width (or use a reasonable max)
        const maxBarsToUse = currentMaxBars > 0 ? currentMaxBars : 30; // Default to 30 if not calculated yet
        if (newData.length > maxBarsToUse) {
          const removedBar = newData.shift();
          if (removedBar) {
            animationValues.delete(removedBar.id);
            animatedBarIds.current.delete(removedBar.id); // Remove from animated tracking
          }
        }

        return newData;
      });
    }, UPDATE_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive]); // Only depend on isActive to prevent unnecessary restarts

  // Create and animate bars using scale transform - optimized to only process new bars
  useEffect(() => {
    if (!isActive || waveformData.length === 0) return;

    // Only process new bars that haven't been animated yet
    const newBars = waveformData.filter(bar => !animatedBarIds.current.has(bar.id));
    
    if (newBars.length === 0) return; // No new bars to animate

    // Batch process new bars
    newBars.forEach((bar) => {
      if (!animationValues.has(bar.id)) {
        animationValues.set(bar.id, new Animated.Value(0.15));
      }

      const animValue = animationValues.get(bar.id);
      if (animValue) {
        animatedBarIds.current.add(bar.id);
        Animated.timing(animValue, {
          toValue: bar.scale,
          duration: UPDATE_INTERVAL * 0.8,
          useNativeDriver: true,
        }).start();
      }
    });
  }, [waveformData, isActive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      animationValues.clear();
      animatedBarIds.current.clear(); // Clear animated bar tracking
    };
  }, []);

  const handleLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  // Add a reset function that can be called externally
  const resetWaveform = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setWaveformData([]);
    animationValues.clear();
    animatedBarIds.current.clear(); // Clear animated bar tracking
    barIdCounter.current = 0;
  };

  // Expose reset function through ref or add it to useEffect cleanup
  useEffect(() => {
    return () => {
      resetWaveform();
    };
  }, []);

  // Removed debug logging to prevent lag during recording

  return (
    <View
      style={styles.waveform}
      onLayout={handleLayout}
    >
      {waveformData.length === 0 && isActive && (
        <View style={{ paddingHorizontal: 8 }}>
          <Text style={{ color: 'white', fontSize: 12 }}>Starting...</Text>
        </View>
      )}
      {waveformData.map((bar, index) => {
        const animValue = animationValues.get(bar.id);
        if (!animValue) return null;

        // Calculate opacity for fade effect (newer bars more opaque)
        const totalBars = waveformData.length;
        const fadeRatio = index / Math.max(1, totalBars - 1);
        const opacity = Math.max(0.3, fadeRatio * 0.7 + 0.3);

        return (
          <Animated.View
            key={bar.id}
            style={[
              styles.bar,
              {
                transform: [{ scaleY: animValue }],
                backgroundColor: Colors.white.light,
                opacity: isActive ? Math.max(0.6, opacity) : 0.3, // Higher minimum opacity for better visibility
              },
            ]}
          />
        );
      })}
    </View>
  );
});

AudioRecorderWave.displayName = 'AudioRecorderWave';

export default AudioRecorderWave;

const styles = StyleSheet.create({
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    marginLeft: 39,
    paddingHorizontal: 16,
    gap: BAR_GAP, // Use the constant for consistency
    overflow: 'hidden', // Prevent any overflow
  },
  bar: {
    width: BAR_WIDTH,
    height: BASE_HEIGHT,
    borderRadius: BAR_WIDTH / 2, // Fully rounded bars like WhatsApp
    minHeight: 4, // Minimum height for visibility
  },
});