import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import { Colors } from '@/constants/Colors';
import { formatNaira } from '@/helpers/utils/utils';
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';

interface CartItemsModalProps {
  visible: boolean;
  onClose: () => void;
  extraItems?: { id: string; quantity: number; price: number; name?: string; image_url?: string; description?: string; subTitle?: string }[];
  complementaryItems?: { id: string; name?: string; image_url?: string }[] | string[]; // Can be IDs or full objects
  title?: string;
  onExtraItemQuantityChange?: (itemId: string, newQuantity: number) => void; // Callback for quantity changes
}

interface ComplementaryItem {
  id: string;
  name?: string;
  image_url?: string;
}

const CartItemsModal: React.FC<CartItemsModalProps> = ({
  visible,
  onClose,
  extraItems = [],
  complementaryItems = [],
  title = 'Additional Items',
  onExtraItemQuantityChange
}) => {
  const hasExtraItems = extraItems && extraItems.length > 0;
  const hasComplementaryItems = complementaryItems && complementaryItems.length > 0;
  const hasAnyItems = hasExtraItems || hasComplementaryItems;

  // Normalize complementary items to objects
  const normalizedComplementaryItems: ComplementaryItem[] = React.useMemo(() => {
    if (!complementaryItems || complementaryItems.length === 0) return [];
    return complementaryItems.map(item => {
      if (typeof item === 'string') {
        return { id: item };
      }
      return item;
    });
  }, [complementaryItems]);

  if (!hasAnyItems) {
    return null;
  }

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      snapPoints={['60%']}
      scrollable={true}
    >
      <Typography size={20} weight="600" style={{ color: Colors.white.mediumLight, marginBottom: 20 }}>
        {title}
      </Typography>

      {hasExtraItems && (
        <View style={{ marginBottom: 24 }}>
          <Typography size={16} weight="600" style={{ color: Colors.white.light, marginBottom: 12 }}>
            Extra Items
          </Typography>
          {extraItems.map((item, index) => {

            const isLastItem = index === extraItems.length - 1;
            return (
              <View 
                key={item.id || `extra-${index}`}
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  paddingVertical: 12,
                  borderBottomWidth: isLastItem ? 0 : 1,
                  borderBottomColor: Colors.gray.dark
                }}
              >
                {item.image_url && (
                  <Image
                    source={{ uri: item.image_url }}
                    style={{ width: 50, height: 50, borderRadius: 25, marginRight: 12 }}
                   
                  />
                )}
                <View style={{ flex: 1,flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Typography size={16} weight="400" style={{ color: Colors.white.mediumLight }}>
                      {item.name || `Item ${item.id}`}
                    </Typography>
                    {(item.description || item.subTitle) && (
                      <Typography size={14} weight="400" style={{ color: Colors.gray.medium, marginTop: 2 }}>
                        {item.description || item.subTitle}
                      </Typography>
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <Naira width={14} height={14} />
                      <Typography size={16} weight="500" style={{ color: Colors.white.light }}>
                        {formatNaira(item.price * item.quantity)}
                      </Typography>
                    </View>
                  </View>
                </View>
                {/* Quantity Selector */}
                <View
            
                  style={{ 
                    flexDirection: 'row', 
                    borderRadius: 100, 
                    borderTopLeftRadius:5,
                    borderTopRightRadius:5,
                    borderBottomLeftRadius:16,
                    borderBottomRightRadius:16,
                    paddingHorizontal: 4, 
                    paddingBottom: 3, 
                    columnGap: 8, 
                    alignItems: "center",
                    height: 38,
                    backgroundColor: "#141414",
                    minWidth: 100,
                    justifyContent: 'space-between'
                  }} 
              
                >
                  <TouchableOpacity 
                    onPress={() => {
                      if (item.quantity > 1 && onExtraItemQuantityChange) {
                        const newQuantity = item.quantity - 1;
                        onExtraItemQuantityChange(item.id, newQuantity);
                      }
                    }}
                    disabled={item.quantity <= 1}
                  >
                    <View className='bg-[#1C1C1C] rounded-full p-1.5'>
                      <Feather 
                        name="minus" 
                        color={item.quantity <= 1 ? Colors.gray.medium : Colors.white.main} 
                        size={19} 
                      />
                    </View>
                  </TouchableOpacity>
                  <Typography size={16} weight='600' style={{ color: Colors.white.dark, fontFamily: 'Nunito', minWidth: 20, textAlign: 'center' }}>
                    {item.quantity}
                  </Typography>
                  <TouchableOpacity 
                    onPress={() => {
                      if (onExtraItemQuantityChange) {
                        const newQuantity = item.quantity + 1;
                        onExtraItemQuantityChange(item.id, newQuantity);
                      }
                    }}
                  >
                    <View className='bg-[#1C1C1C] rounded-full p-1.5'>
                      <Feather name="plus" color={Colors.white.main} size={19} />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {hasComplementaryItems && (
        <View>
          <Typography size={16} weight="600" style={{ color: Colors.white.light, marginBottom: 12 }}>
            Complementary Items
          </Typography>
          {normalizedComplementaryItems.map((item, index) => {
            const itemName = item.name || `Item ${item.id}`;
            const isLastItem = index === normalizedComplementaryItems.length - 1;
            
            return (
              <View 
                key={item.id || `comp-${index}`}
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  paddingVertical: 12,
                  borderBottomWidth: isLastItem ? 0 : 1,
                  borderBottomColor: Colors.gray.dark
                }}
              >
                {item.image_url && (
                  <Image
                    source={{ uri: item.image_url }}
                    style={{ width: 50, height: 50, borderRadius: 8, marginRight: 12 }}
                    resizeMode="cover"
                  />
                )}
                <View style={{ flex: 1 }}>
                  <Typography size={16} weight="500" style={{ color: Colors.white.mediumLight }}>
                    {itemName}
                  </Typography>
                  <Typography size={14} weight="400" style={{ color: Colors.gray.medium, marginTop: 4 }}>
                    Free complementary item
                  </Typography>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </BottomSheetModal>
  );
};

export default CartItemsModal;

