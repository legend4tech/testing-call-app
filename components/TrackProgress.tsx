import Delivered from "@/assets/svgs/delivered.svg";
import Naira from "@/assets/svgs/nairaBag.svg";
import Order from "@/assets/svgs/order status.svg";
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
const trackingData = [
  {time:"May 03, 2024 14:33", title: 'Payment confirmed' },
  { time:"May 03, 2024 14:33",title: 'Packaged and out for delivery' },
  {time:"May 03, 2024 14:33", title: 'Delivered' },

];

const TrackProgress = () => {
  return (
    <View style={styles.container}>
      {trackingData.map((item, index) => (
        <View key={index} style={styles.timelineItem}>
          {/* Vertical line and circle */}
          <View style={styles.lineContainer}>
            {/* The circle and checkmark are conditional based on the item index */}
            <View style={[styles.circle, index === 0 && styles.completedCircle]}>
              {index === 0 && (
                <MaterialIcons name="done" size={16} color="white" />
              )}
            </View>
            {index < trackingData.length - 1 && (
              // The line style is conditional based on the item index
              <View style={index === 0 ? styles.completedLine : styles.dashedLine} />
            )}
          </View>

          {/* Timeline content */}
          <View style={styles.content}>
            <View style={index > 0 && { opacity: 0.5 }}>
              {index === 0 ? <Naira/> : (index === 1 ? <Order /> : <Delivered />)}
            </View>
            <View>
              <Typography color={index > 0 ? "#949494" : Colors.white.main} size={16}>
                {item.title}
              </Typography>
              <Typography color={index > 0 ? "#404040" : "#6A6A6A"} style={{paddingBottom:13}} size={12}>
                {item.time}
              </Typography>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  lineContainer: {
    alignItems: 'center',
    marginRight: 15,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    // Add centering for the checkmark
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#454545',
    zIndex: 1,
  },
  completedCircle: {
    backgroundColor: '#0B5297', 
  },
  dashedLine: {
    width: 2,
    flex: 1,
    borderWidth: 1,
    borderColor: '#454545',
    borderStyle: 'dashed',
    marginTop: -10, 
    marginBottom: -25,
  },
  completedLine: {
    width: 2,
    flex: 1,
    borderWidth: 1,
    borderColor: '#0B5297', 
    borderStyle: 'solid',
    marginTop: -10, // Adjusted to start from the center of the circle
    marginBottom: -25, // Adjusted to connect to the next item
  },
  content: {
    flex: 1,
    flexDirection:"row",
    columnGap:6
  },

  timeText: {
    textAlign: 'center',
    color: '#FFFFFF',
  },
});

export default TrackProgress;
