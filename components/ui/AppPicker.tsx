import { Colors } from "@/constants/Colors";

import { setState } from "@/redux/reducers/storeSlice";

import { setState as setUserState } from "@/redux/reducers/userSlice";

import { RootState } from "@/redux/store";

import Entypo from "@expo/vector-icons/Entypo";

import React, { memo, useCallback, useRef, useState } from "react";

import {

  Animated,

  Dimensions,

  FlatList,

  Modal,

  Pressable,

  StyleSheet,

  TouchableWithoutFeedback,

  View

} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import Typography from "@/components/formatting/Typography";



export type PickerOption = {

  label: string;

  value: string;

  [key: string]: any;

};



type Props = {

  options: PickerOption[];

  selectedValue: PickerOption | null;

  onValueChange: (item: PickerOption) => void;

  storeValueResolver?: (item: PickerOption) => any;

  placeholder?: string;

  viewStyle?: any;

  itemKey?:string;

  label?: string;

  storeKey?: string;

  productData?: string;

  bgStyle?: string 

  placeholderColor?:string

};



const AppPicker = ({

  options,



  selectedValue,

  onValueChange,

  placeholder,

  storeValueResolver,

  viewStyle,

  itemKey,

  placeholderColor,

  storeKey,

  bgStyle,

  label,

}: Props) => {

  const [isModalVisible, setIsModalVisible] = useState(false);

  const { storeFormData, productDatas } = useSelector(

    (state: RootState) => state.userStore

  );

  const { newItemUnsavedChnages} = useSelector(

    (state: RootState) => state.user

  );

  const dispatch = useDispatch();

  const slideAnim = useRef(new Animated.Value(0)).current; 

const {width}=Dimensions.get("window")

  const closeModal = useCallback(() => {

    Animated.timing(slideAnim, {

      toValue: 0,

      duration: 250,

      useNativeDriver: true,

    }).start(() => setIsModalVisible(false));

  }, [slideAnim]);



  const openModal = () => {

    setIsModalVisible(true);

    Animated.timing(slideAnim, {

      toValue: 1,

      duration: 300,

      useNativeDriver: true,

    }).start();

  };



  const handleSelect = useCallback(

    (item: PickerOption) => {

      onValueChange(item);



      if (storeKey) {

        const valueToStore = storeValueResolver ? storeValueResolver(item) : item;

        dispatch(

          setState({

            key: "storeFormData",

            value: {

              ...storeFormData,

              [storeKey]: valueToStore,

            },

          })

        );

      }

if(itemKey){

	dispatch(setUserState({key:"newItemUnsavedChnages",value:{...newItemUnsavedChnages,status:item}}))

}

      if (productDatas) {

        dispatch(

          setState({

            key: "productDatas",

            value: {

              ...productDatas,

              products: {

                ...productDatas?.products,

                status: item.value,

              },

            },

          })

        );

      }



      closeModal();

    },

    [dispatch, onValueChange, storeFormData, storeKey, storeValueResolver, productDatas, closeModal]

  );



  // animate translateY

  const translateY = slideAnim.interpolate({

    inputRange: [0, 1],

    outputRange: [500, 0], 

  });



  return (

    <View style={[viewStyle]}>

      {label && (

        <Typography size={16} weight="500" color={Colors.gray.medium} style={styles.label}>

          {label}

        </Typography>

      )}



      <Pressable style={[styles.pickerButton,{backgroundColor:bgStyle?bgStyle: "#1C1C1C",}]} onPress={openModal}>

        <Typography style={styles.pickerButtonText}  color={selectedValue?.value ? "#fff" : (placeholderColor || "rgba(236, 236, 236, .2)")}>

          {selectedValue?.label || placeholder || "Select option"}

        </Typography>

        <Entypo name={isModalVisible ? "chevron-up" : "chevron-down"} size={20} color="#8F8F8F" />

      </Pressable>



      <Modal visible={isModalVisible} transparent animationType="none" onRequestClose={closeModal} >

        <TouchableWithoutFeedback onPress={closeModal} className="" >

          <View style={styles.modalOverlay}>

            <TouchableWithoutFeedback>

              <Animated.View style={[styles.modalContent, { transform: [{ translateY }] }]} >

                <FlatList

                  data={options}

                  keyExtractor={(item) => item.value}

                  renderItem={({ item ,index}) => {

                        const isLastItem = index === options.length - 1;

                    return(

                    <Pressable style={[styles.modalItem, !isLastItem && styles.itemBorder,]}  onPress={() => handleSelect(item)}>

                      <Typography style={styles.modalItemText}>{item.label}</Typography>

                    </Pressable>)

                  }}

                />

              </Animated.View>

            </TouchableWithoutFeedback>

          </View>

        </TouchableWithoutFeedback>

      </Modal>

    </View>

  );

};



export default memo(AppPicker);



const styles = StyleSheet.create({

  label: {

    marginBottom: 8,

  },

  pickerButton: {

    

    borderRadius: 200,

    padding: 16,

    flexDirection: "row",

    justifyContent: "space-between",

  },

  pickerButtonText: {

   

    fontSize: 16,

    fontWeight: "600",

  },

  itemBorder: {

    borderBottomWidth: 0.18,

    borderBottomColor: "#4a4a4a", // Assuming you have gray.800 in your Colors

  },

  modalOverlay: {

    flex: 1,

    justifyContent: "center", 

    backgroundColor: "rgba(0, 0, 0, 0.8)",

  },

  modalContent: {

    backgroundColor: "#1C1C1C",

    paddingVertical: 8,

    paddingHorizontal: 14,

    borderRadius: 20,

    margin:"auto",

    width: "85%",

   

    maxHeight: "70%",

  },

  modalItem: {

    paddingVertical: 10,

    

  },

  modalItemText: {

    fontSize: 16,

    color: Colors.white.light,

  },

});

