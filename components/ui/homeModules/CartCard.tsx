import Note from "@/assets/svgs/note-2.svg";

import Trash from "@/assets/svgs/trash.svg";

import Typography from '@/components/formatting/Typography';
import MoreIconFill from "@/components/icons/MoreIconFill";

import { Naira } from '@/components/icons/Naira';

import BlockUserModal from "@/components/modals/BlockUserModal";
import CartItemsModal from "@/components/modals/CartItemsModal";
import CartNote from "@/components/modals/CartNote";

import { Colors } from '@/constants/Colors';
import { formatNaira } from "@/helpers/utils/utils";

import { Feather } from "@expo/vector-icons";

import React, { useEffect, useRef, useState } from 'react';

import { Dimensions, FlatList, Image, Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



interface CartCardProps {

  data: any;

  lastItem?: boolean;

  quantity: number;

  onIncrement: () => void;

  onDecrement: () => void;

  onRemove: () => void;

  note?: string; // Note for this cart item

  onNoteUpdate?: (note: string) => void; // Callback when note is updated

  extraItems?: { id: string; quantity: number; price: number; name?: string; image_url?: string }[]; // Extra items with quantities

  complementaryItems?: string[] | { id: string; name?: string; image_url?: string }[]; // Complementary item IDs or objects

  extrasGroups?: any[]; // Available extras groups from product

  complementaryGroups?: any[]; // Available complementary groups from product

  onExtraItemQuantityChange?: (cartItemId: string | number, extraItemId: string, newQuantity: number) => void; // Callback for extra item quantity changes

  availableQuantity?: number | null; // Available quantity in stock (null if unlimited)

}



export default function CartCard({ data, lastItem, quantity, onIncrement, onDecrement, onRemove, note = '', onNoteUpdate, extraItems = [], complementaryItems = [], extrasGroups = [], complementaryGroups = [], onExtraItemQuantityChange, availableQuantity }: CartCardProps) {

  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [isUpdatingNote, setIsUpdatingNote] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [modalImages, setModalImages] = useState<{ url: string }[]>([]);
  const imageListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get('window');

  // Check if item has extra or complementary items
  // Normalize complementaryItems to ensure we can count them properly
  const normalizedComplementaryItems = Array.isArray(complementaryItems) ? complementaryItems : [];
  const normalizedExtraItems = Array.isArray(extraItems) ? extraItems : [];

  const hasExtraItems = normalizedExtraItems.length > 0;
  const hasComplementaryItems = normalizedComplementaryItems.length > 0;

  // Show badge only if there are selected items (not available groups)
  const hasAdditionalItems = hasExtraItems || hasComplementaryItems;

  // Calculate count: only selected items
  const additionalItemsCount = normalizedExtraItems.length + normalizedComplementaryItems.length;

  const isDecrementDisabled = quantity <= 1;
  
  // Check if increment should be disabled (when quantity reaches available quantity limit)
  const isIncrementDisabled = availableQuantity !== null && availableQuantity !== undefined && quantity >= availableQuantity;

  // Get product image from multiple possible fields
  const productImage = data?.product_image_url
    || data?.product_image_id
    || data?.images?.[0]?.url
    || data?.images?.[0]?.uri
    || data?.image_url
    || data?.image
    || '';

  // Normalize product images for modal (handle both single image and images array)
  const productImages = React.useMemo(() => {
    // If images array exists and has items, use it
    if (data?.images && Array.isArray(data.images) && data.images.length > 0) {
      return data.images.map((img: any) => ({ url: img?.url || img?.uri || img }));
    }
    // If single productImage exists, create array with one item
    if (productImage) {
      return [{ url: productImage }];
    }
    return [];
  }, [data?.images, productImage]);

  // Handle product image press - open modal with all images
  const handleProductImagePress = (index: number) => {
    if (productImages.length > 0) {
      setModalImages(productImages);
      setSelectedImageIndex(index);
      setShowImageModal(true);
    }
  };

  const skipFirstViewableRef = useRef(false);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (skipFirstViewableRef.current) {
      skipFirstViewableRef.current = false;
      return;
    }
    if (viewableItems.length > 0) {
      setSelectedImageIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50
  }).current;

  useEffect(() => {
    if (showImageModal && imageListRef.current && modalImages.length > 0) {
      skipFirstViewableRef.current = true;
      setTimeout(() => {
        try {
          imageListRef.current?.scrollToIndex({
            index: selectedImageIndex,
            animated: false
          });
        } catch (error) {
          // Fallback to scrollToOffset if scrollToIndex fails
          imageListRef.current?.scrollToOffset({
            offset: selectedImageIndex * width,
            animated: false
          });
        }
      }, 100);
    }
  }, [showImageModal, selectedImageIndex, modalImages.length, width]);



  // Truncate product name if longer than 15 characters

  const productName = data?.product_name || '';

  const truncatedName = productName.length > 15

    ? productName.substring(0, 15) + '...'

    : productName;



  // Truncate description if longer than 15 characters

  const description = data?.desc || '';

  const truncatedDesc = description.length > 15

    ? description.substring(0, 15) + '...'

    : description;



  const handleRemoveClick = () => {

    setShowRemoveModal(true);

  };



  const handleConfirmRemove = () => {

    onRemove();

    setShowRemoveModal(false);

  };

  const handleNotePress = () => {
    setShowNoteModal(true);
  };

  const handleSaveNote = (noteText: string) => {
    setIsUpdatingNote(true);
    // Simulate async update (you can make this async if needed)
    setTimeout(() => {
      onNoteUpdate?.(noteText);
      setIsUpdatingNote(false);
      setShowNoteModal(false);
    }, 300);
  };



  return (

    <>

      <View className='flex-row justify-center items-center mb-4'>

        {productImage ? (
          <TouchableOpacity
            onPress={() => handleProductImagePress(0)}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: productImage }}
              className='h-16 w-16 rounded-xl mr-3 mb-5'
              resizeMode="cover"
            />
            {/* Show image count badge if multiple images */}
            {productImages.length > 1 && (
              <View className='rounded-sm px-1 py-0.5 flex-row justify-center items-center bg-[#0E0E0E33] absolute bottom-6 left-2'>
                <Typography size={8} weight='400' style={{ color: '#ECECEC' }}>{productImages.length}</Typography>
              </View>
            )}
          </TouchableOpacity>
        ) : (
          <View className='h-16 w-16 rounded-xl mr-3 mb-5 bg-gray-800 items-center justify-center'>
            <Typography size={12} color={Colors.gray.medium}>No Image</Typography>
          </View>
        )}

        <View className={`flex-1 ${!lastItem ? 'border-b-[0.5px] border-b-gray-900' : ''} pb-2`}>

          <View className='flex-row justify-between items-center'>

            <View style={{ flex: 1, marginRight: 8 }}>
              <View className="flex-row items-center gap-x-2">
           
                <Typography size={18} weight='700' style={{ color: Colors.white.light, textTransform: 'capitalize' }} numberOfLines={1} ellipsizeMode="tail">{truncatedName}</Typography>
                {hasAdditionalItems && (
                  <TouchableOpacity
                    className='flex-row items-center justify-center bg-[#141414] px-3 py-1.5 rounded-full mr-4'
                    onPress={() => setShowItemsModal(true)}
                    style={{ minWidth: 32 }}
                  >
                    <Feather name="plus" size={10} color={Colors.white.light} />
                    <Typography size={8} weight='600' style={{ color: Colors.white.light }}>{additionalItemsCount}</Typography>
                  </TouchableOpacity>
                )}
              </View>

              {data?.desc && <Typography size={14} weight='400' style={{ color: Colors.white.dark, paddingTop: 3 }} numberOfLines={1} ellipsizeMode="tail">{truncatedDesc}</Typography>}

            </View>

            <View className='flex-row items-center gap-0.5'>

              <Naira width={11} height={11} />

              <Typography style={{ color: Colors.white.light }} size={16} weight='600'>{formatNaira(data?.total_price)}</Typography>

            </View>

          </View>

          <View className='flex-row justify-between items-center'>

            <View className='flex-row items-center'>

              <TouchableOpacity onPress={handleRemoveClick} className='flex-row items-center mr-2'>

                <Trash style={{ marginRight: 5 }} />

                <Typography size={16} weight='400' style={{ color: '#9A2525' }}>Remove</Typography>

              </TouchableOpacity>

              <TouchableOpacity
                className='flex-row items-center mr-2'
                onPress={handleNotePress}
              >
                <Note style={{ marginRight: 4 }} />
                <Typography size={16} weight='400' style={{ color: Colors.gray.medium }}>
                  Note
                </Typography>

              </TouchableOpacity>
           {  hasAdditionalItems&& <TouchableOpacity
                className='flex-row gap-x-1 items-center mr-4'
                onPress={() => setShowItemsModal(true)}
              >
                <MoreIconFill/>
                <Typography size={16} weight='400' style={{ color: Colors.gray.medium }}>
                More
                </Typography>

              </TouchableOpacity>}


            </View>

            <View className="h-[38px] rounded-full w-[106px] flex-row justify-between items-center">

              <TouchableOpacity

                onPress={onDecrement}

                disabled={isDecrementDisabled}

                style={{ opacity: isDecrementDisabled ? 0.5 : 1 }}

              >

                <View className="bg-[#141414] p-1 rounded-full">

                  <Feather name="minus" size={20} color={isDecrementDisabled ? Colors.gray.medium : "#ECECEC"} />

                </View>

              </TouchableOpacity>

              <Typography size={16} weight='600' style={{ color: Colors.white.main, fontFamily: 'Nunito' }}>
                {quantity}
              </Typography>

              <TouchableOpacity 
                onPress={onIncrement}
                disabled={isIncrementDisabled}
                style={{ opacity: isIncrementDisabled ? 0.5 : 1 }}
              >

                <View className="bg-[#141414] p-1 rounded-full">
                  <Feather name="plus" size={20} color={isIncrementDisabled ? Colors.gray.medium : "#ECECEC"} />

                </View>

              </TouchableOpacity>

            </View>

          </View>

        </View>

      </View>



      <BlockUserModal

        svg={<Trash />}

        visible={showRemoveModal}

        onClose={() => setShowRemoveModal(false)}

        onCancel={() => setShowRemoveModal(false)}

        onBlock={handleConfirmRemove}

        title="Remove from cart"

        subTitle1={`Are you sure you want to remove "${data?.product_name}" from your cart?`}

        leftBtnText="Cancel"

        rightBtnText="Remove"

        variant="danger"

      />

      <CartNote
        visible={showNoteModal}
        onClose={() => setShowNoteModal(false)}
        onAddToCart={handleSaveNote}
        isLoading={isUpdatingNote}
        initialNote={note}
        title="Edit note"
      />

      <CartItemsModal
        visible={showItemsModal}
        onClose={() => setShowItemsModal(false)}
        extraItems={extraItems}
        complementaryItems={complementaryItems}
        title="Additional Items"
        onExtraItemQuantityChange={(extraItemId: string, newQuantity: number) => {
          if (onExtraItemQuantityChange) {
            // Use item_id from data if available, otherwise use id
            const cartItemId = data?.item_id || data?.id || data?.product?.id;
            if (cartItemId) {
              onExtraItemQuantityChange(cartItemId, extraItemId, newQuantity);
            }
          }
        }}
      />

      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.95)', justifyContent: 'center', alignItems: 'center' }}
          onPress={() => setShowImageModal(false)}
        >
          <Pressable
            style={{ position: 'absolute', top: insets.top + 10, right: 20, zIndex: 10 }}
            onPress={() => setShowImageModal(false)}
          >
            <Feather name="x" size={30} color={Colors.white.main} />
          </Pressable>

          <View
            pointerEvents="box-none"
            style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' }}
          >
            <FlatList
              ref={imageListRef}
              data={modalImages.length > 0 ? modalImages : productImages}
              initialScrollIndex={selectedImageIndex}
              horizontal
              pagingEnabled
              keyExtractor={(item, index) => item?.url || index.toString()}
              showsHorizontalScrollIndicator={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              style={{ flex: 1 }}
              contentContainerStyle={{ alignItems: 'center', justifyContent: 'center' }}
              getItemLayout={(data, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              renderItem={({ item, index }) => (
                <View style={{ width, flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <Image
                    source={{ uri: item?.url }}
                    style={{ width: width * 0.9, height: width * 0.9 }}
                    resizeMode="contain"
                  />
                </View>
              )}
            />
          </View>

          <View
            pointerEvents="none"
            style={{ position: 'absolute', bottom: insets.bottom + 20, alignSelf: 'center' }}
          >
            <Typography size={16} weight="500" style={{ color: Colors.white.main }}>
              {selectedImageIndex + 1} / {(modalImages.length > 0 ? modalImages.length : productImages.length) || 0}
            </Typography>
          </View>
        </Pressable>
      </Modal>

    </>

  )

}



const styles = StyleSheet.create({})
