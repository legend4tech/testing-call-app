import { Colors } from '@/constants/Colors';
import { ImageAsset } from '@/helpers/types/store/store.types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
export interface ImageTypeProps {
  productImages: ImageAsset[];
  setIsDeleteImage: (visible: boolean) => void;
  setSelectedImg: (uri: string) => void;
  productId?: string;
  loading?: boolean
}

const DraggableFlatlist = ({ productImages, setIsDeleteImage, loading, setSelectedImg, }: ImageTypeProps) => {

  const navigation = useNavigation<any>();
  const handleEditImage = () => {
    navigation.navigate('ImagePreview');
  };
  const handleSelectImage = (img: any) => {
    setIsDeleteImage(true);
    setSelectedImg(img)
  }


  return (
    <DraggableFlatList
      data={productImages}
      horizontal
      activationDistance={2}
      keyExtractor={(item, index) => {
        // Use unique identifiers in order of preference
        if (item.assetId) return `img-${item.assetId}`;
        if (item.id) return `img-${item.id}`;
        if (item.uri) return `img-uri-${item.uri}`;
        if (item.url) return `img-url-${item.url}`;
        // Fallback to index for uniqueness (index is unique within the array)
        return `img-index-${index}`;
      }}
      
      renderItem={({ item, drag, isActive,  }) => (
        <ScaleDecorator>
          <Pressable className="relative"
            onPressIn={drag}
            onPress={handleEditImage}
            disabled={isActive}
            style={{ margin: 5 }}
          >
            <Image
              className='h-20 w-20 rounded-[12px]'
              source={{ uri: item.uri ? item.uri : item.url }}
              style={{ borderRadius: 12 }}
            />
            <Pressable disabled={loading} onPress={() => handleSelectImage(item)} style={{ position: "absolute", right: 8, top: 8 }} className="h-4 w-4 bg-[#6A6A6A] rounded-full flex-row justify-center items-center">
              {/* <Pressable onPress={()=>{ handleDelete(item)}}> */}

              <Ionicons name="close-sharp" size={14} color="white" />
              {/* </Pressable> */}
            </Pressable>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator
                size="large"
                color={Colors.white.medium2}
              />
            </View>
          )}
          </Pressable>
        </ScaleDecorator>
      )}
    />
  )
}

export default DraggableFlatlist

const styles = StyleSheet.create({
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.45)",  //Correctly apply the opacity

  },
})