import { Colors } from '@/constants/Colors';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

export default function TimePicker() {
  const [time, setTime] = useState(new Date());
  const [show, setShow] = useState(false);

  // const onChange = (event: any, selectedTime?: Date) => {
  //   if (selectedTime) {
  //     setTime(selectedTime);
  //   }
  // };
  const onChange = (event: any, selectedTime?: Date) => {
  if (Platform.OS === "android") {
    if (event.type === "set" && selectedTime) {
      setTime(selectedTime); // update time
    }
    setShow(false); // close whether user pressed OK or Cancel
  } else {
    if (selectedTime) {
      setTime(selectedTime);
    }
  }
};


  const hours = time.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedTime = time.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (show) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(300);
    }
  }, [show]);

  return (
    <View>
      <View style={styles.container}>
        <TouchableOpacity style={styles.timeBox} onPress={() => setShow(true)}>
          <Typography color={Colors.white.main} style={styles.timeText}>
            {`${formattedTime}  ${Platform.OS==="ios" ?ampm:""}`}
          </Typography>
        </TouchableOpacity>

        {show && Platform.OS === 'ios' && (
          <Modal transparent>
            {/* Overlay stays still */}
            <Pressable style={styles.modalBackground} onPress={() => setShow(false)}>
              <View style={StyleSheet.absoluteFillObject} />
            </Pressable>

            {/* Only modal slides */}
            <Animated.View
            className="items-center"
              style={[
                styles.modalContent,
                { transform: [{ translateY: slideAnim }] },
              ]}
            >
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                themeVariant="dark"
                onChange={onChange}
              />
            </Animated.View>
          </Modal>
        )}

        {show && Platform.OS === 'android' && (
          <DateTimePicker
            value={time}
            mode="time"
            display="clock"
            // themeVariant="dark"
            onChange={onChange}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  timeBox: {
    borderRadius: 8,
  },
  timeText: {
    color: 'white',
    fontSize: 16,
  },
  modalBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.primary.main,
    padding: 20,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
});
