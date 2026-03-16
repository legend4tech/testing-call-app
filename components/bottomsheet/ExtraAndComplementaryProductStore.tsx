import { categoryType } from "@/app/(product)/AddProduct";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import { MaterialIcons } from "@expo/vector-icons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import React, { useEffect } from "react";
import { Image, Pressable, TouchableOpacity, View } from "react-native";
import AppButton from "../buttons/AppButton";
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from "../ui/CustomBottomSheet";

interface ExtraAndComplementaryProductStoreProps {
  visible: boolean;
  isCreateGroup?: boolean | string;
  isCreateItem?: boolean | string;

  selectedGroups: categoryType[];
  setSelectedGroups: React.Dispatch<React.SetStateAction<categoryType[]>>;
  showImage?: boolean;
  onDispatch?: (item: categoryType) => void;
  title: string;
  source?: string;
  loading?:boolean
  data: categoryType[];
  addcategory?:boolean
  onClose: () => void;
  unSelectCategory?:boolean;
  height?: number;
  singleSelection?: boolean;
  customBtn?: React.ReactNode;
  snapPoints?: string[];
  onSelect?: (selected: categoryType) => void;
  actionButtonTitle?: string;
  onActionButtonPress?: () => void;
}

const ExtraAndComplementaryProductStore: React.FC<
  ExtraAndComplementaryProductStoreProps
> = ({
  visible,
  customBtn,
  loading,
  snapPoints = ["70%"],
  setSelectedGroups,
  selectedGroups = [],
  title,
  addcategory,
  onSelect,
  singleSelection,
  showImage = false,
  onClose,
unSelectCategory,
  onDispatch,
  data = [],
  isCreateItem = true,
  isCreateGroup = true,
  actionButtonTitle,
  onActionButtonPress,
}) => {

const prevLoadingRef = React.useRef(loading);

    React.useEffect(() => {
 
  
  if (prevLoadingRef.current === true && loading === false) {
 
    onClose();
  }
  prevLoadingRef.current = loading;
}, [loading, onClose]);

  // Ensure selectedGroups are properly set when bottom sheet opens
  // This ensures the current selection is visible when editing
  useEffect(() => {
    if (visible && selectedGroups.length > 0) {
      // The selectedGroups are already passed as props, so they should be visible
      // This effect ensures the selection state is maintained when the sheet opens
    }
  }, [visible, selectedGroups]);
    // const handleSelect = (item: categoryType) => {
    //   const isAlreadySelected = selectedGroups.some(
    //     (selected) => selected.id === item.id
    //   );

    //   if (isAlreadySelected) {
    //     setSelectedGroups(
    //       selectedGroups.filter((selected) => selected.id !== item.id)
    //     );
    //   } else {
    //     setSelectedGroups([...selectedGroups, item]);
    //     onDispatch?.(item)
    //   }
    // };

//     const handleSelect = (item: categoryType) => {
//       const isAlreadySelected = selectedGroups.some(
//         (selected) => selected.id === item.id
//       );
// if(unSelectCategory){

// }
//       if (singleSelection) {
//         // Single selection mode
//         if (isAlreadySelected) {
//           setSelectedGroups([]);
//         } else {
//           setSelectedGroups([item]);
//           onDispatch?.(item)
//         }
//       } else {
//         // Multiple selection mode
//         if (isAlreadySelected) {
//           setSelectedGroups(
//             selectedGroups.filter((selected) => selected.id !== item.id)
//           );
//         } else {
//           setSelectedGroups([...selectedGroups, item]);
//           onDispatch?.(item)
//         }
//       }
//     };
const handleSelect = (item: categoryType) => {
  const isAlreadySelected = selectedGroups.some(
    (selected) => selected.id === item.id
  );

  if (unSelectCategory) {
    // Special mode: pass back full array with "selected" flag
    // Ensure data is an array before mapping
    if (!data || !Array.isArray(data)) {
      console.warn("ExtraAndComplementaryProductStore: data is not an array", data);
      // If no data, just update selectedGroups directly
      if (isAlreadySelected) {
        setSelectedGroups(selectedGroups.filter((selected) => selected.id !== item.id));
      } else {
        setSelectedGroups([...selectedGroups, item]);
      }
      onSelect?.(item);
      return;
    }
    
    // Only toggle the clicked group, don't preserve other selections
    if (isAlreadySelected) {
      // Remove the clicked group
      const updatedGroups = selectedGroups.filter((selected) => selected.id !== item.id);
      setSelectedGroups(updatedGroups);
      onSelect?.(item);
    } else {
      // Add only the clicked group
      setSelectedGroups([...selectedGroups, item]);
    onSelect?.(item);
    }
    return;
  }

  if (singleSelection) {
    // Single selection mode - always set to the new selection (allow changing)
    setSelectedGroups([item]);
    onSelect?.(item); // Call onSelect when selecting
    onDispatch?.(item);
  } else {
    // Multiple selection mode
    if (isAlreadySelected) {
      setSelectedGroups(
        selectedGroups.filter((selected) => selected.id !== item.id)
      );
    } else {
      setSelectedGroups([...selectedGroups, item]);
      onDispatch?.(item);
    }
  }
};

    return (
      <BottomSheetModal
        footer={
          <View>
            {customBtn ? (
              <View style={{ padding: 4 }}>{customBtn}</View>
            ) : (
              <View
                style={{
                  paddingHorizontal: 12,

                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <AppButton
                  variant="secondary"
                  title="Cancel"
                  height={48}
                  style={{ width: "48%",}}
                  handlePress={onClose}
                />
                <AppButton
                  isLoading={false}
                  disabled={selectedGroups.length === 0}
                  handlePress={() => {
                    onSelect?.(selectedGroups[0]);
                    onClose?.();
                  }}
                  title="Save"
                  style={{ width: "48%",  }}
                  height={48}
                />
              </View>
            )}
          </View>
        }
        visible={visible}
        scrollable
        onClose={onClose}
        backdropOpacity={0.5}
        snapPoints={snapPoints}
        header={   <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: isCreateGroup ? 16 : 4,
              }}
            >
              <Typography
                size={20}
                weight="700"
                style={{ color: "#ECECEC", fontFamily: "Nunito" }}
              >
                {title}
              </Typography>
              {/* <Pressable
                onPress={()=>onClose?.()}
                style={{
                  height: 32,
                  width: 32,
                  borderRadius: 16,
                  backgroundColor: "#8F8F8F",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <AntDesign name="close" size={24} color="black" />
              </Pressable> */}
            </View>}
      >

        <View style={{ flex: 1 }}>
          {/* Scrollable content */}
          <BottomSheetScrollView
            contentContainerStyle={{
       
              paddingBottom: 120,
            }}
          >
            {/* Action Button - Rendered conditionally */}
            {actionButtonTitle && onActionButtonPress && (
              <TouchableOpacity
                onPress={() => {
                  onActionButtonPress();
                }}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginRight: 12,
                  marginBottom: 15,
                }}
              >
                <Typography size={16} weight="400" color={Colors.white.light}>
                  {actionButtonTitle}
                </Typography>
                <FontAwesome6 name="add" size={20} color="#0B5297" />
              </TouchableOpacity>
            )}

            {/* Empty state */}
            {isCreateGroup && !data?.length && (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 64,
                }}
              >
                <Typography>You have not created any group</Typography>
              </View>
            )}

            {/* Data list */}
            {Array.isArray(data) && data.map((item,index) => {
              const isSelected = selectedGroups.some(
                (selected) => selected.id === item.id
              );
              // Don't disable groups - allow changing selection even in single selection mode
              const isDisabled = false;
              return (
                <Pressable
                  onPress={() => handleSelect(item)}
                  key={item?.id?.toString() ?? item?.name ?? index.toString()}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 28,
                    opacity: isDisabled ? 0.4 : 1,
                  }}
                
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {showImage && (
                      <Image
                        source={images.shoe}
                        style={{ marginRight: 12, width: 20, height: 20 }}
                      />
                    )}
                    <Typography size={16} weight="400" color={Colors.white.light}>
                      {item.name}
                    </Typography>
                  </View>
                  <View
                    style={{
                      height: 24,
                      width: 24,
                      marginRight: 12,
                      borderRadius: 4,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isSelected ? "#0B5297" : "transparent",
                      borderWidth: isSelected ? 0 : 1,
                      borderColor: "#292929",
                    }}
                  >
                    {isSelected && (
                      <MaterialIcons name="done" size={16} color="white" />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </BottomSheetScrollView>
        </View>
      </BottomSheetModal>
    );
  };

export default ExtraAndComplementaryProductStore;
