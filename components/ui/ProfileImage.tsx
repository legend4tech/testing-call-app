import React, { useEffect, useRef } from "react";

import { Animated, Modal, Platform, Pressable, StyleSheet, TouchableOpacity } from "react-native";

import Typography from "@/components/formatting/Typography";

interface ProfileProps {

  showModal: boolean;

  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;

  handleSelect: (mode: "gallery" | "camera") => void;

}

const ProfileImage = ({ showModal, handleSelect, setShowModal }: ProfileProps) => {

  const slideAnim = useRef(new Animated.Value(300)).current; // start offscreen (300px down)

  useEffect(() => {

    if (showModal) {

      Animated.timing(slideAnim, {

        toValue: 0,

        duration: 300,

        useNativeDriver: true,

      }).start();

    } else {

      Animated.timing(slideAnim, {

        toValue: 300,

        duration: 200,

        useNativeDriver: true,

      }).start();

    }

  }, [showModal]);

  return (

    <Modal

      visible={showModal}

      transparent

      animationType="fade" // only backdrop fades

      onRequestClose={() => setShowModal(false)}

      statusBarTranslucent={Platform.OS === 'android'}

    >

      <Pressable style={styles.backdrop} onPress={() => setShowModal(false)}>

        <Animated.View

          style={[

            styles.modalContent,

            { 

              transform: [{ translateY: slideAnim }],

            }, 

          ]}

        >

          <Typography style={{ marginBottom: 30 }} color="#ececec" weight="500" size={20}>

            Set profile picture

          </Typography>

          {[

            { label: "Take photo", mode: "camera" as const },

            { label: "Choose from gallery", mode: "gallery" as const },

          ].map((item, index, array) => (

            <TouchableOpacity

              key={item.mode}

              onPress={() => handleSelect(item.mode)}

              style={[

                styles.option,

                index !== array.length - 1 && styles.optionWithBorder,

              ]}

            >

              <Typography color="#ececec" weight="400" size={16}>

                {item.label}

              </Typography>

            </TouchableOpacity>

          ))}

        </Animated.View>

      </Pressable>

    </Modal>

  );

};

const styles = StyleSheet.create({

  backdrop: {

    flex: 1,

    backgroundColor: "rgba(0,0,0,0.6)",

    justifyContent: "flex-end",

  },

  modalContent: {

    backgroundColor: "#141414",

    borderTopLeftRadius: 30,

    borderTopRightRadius: 30,

    paddingHorizontal: 24,

    paddingTop: 20,

    paddingBottom: 40,

    marginBottom: 0,

  },

  option: {

    paddingVertical: 16,

  },

  optionWithBorder: {

    borderBottomWidth: 1,

    borderBottomColor: "rgba(255, 255, 255, 0.1)",

  },

});

export default ProfileImage;


