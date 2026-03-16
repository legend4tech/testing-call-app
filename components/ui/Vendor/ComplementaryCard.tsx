import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import { Colors } from '@/constants/Colors';
import { formatNaira } from '@/helpers/utils/utils';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';

interface ComplementaryCardProps {
  complementaries: any[];
  showCart?: boolean;
  showTick?: boolean;
  hasprice?: boolean;
  expandTitle: string;
  expandSubTitle?: string;
  expandOptions?: string;
  hasSubTitle?: boolean;
  marginB?: number;
  dividerHeight?: number;
  singleSelection?: boolean; // If true, only one item can be selected at a time (radio button behavior)
  onSelectionChange?: (selectedItems: { id: string; quantity: number; price: number; name?: string; image_url?: string; description?: string; subTitle?: string }[]) => void;
  onTickSelectionChange?: (selectedItems: { id: string; name?: string; image_url?: string }[]) => void; // For complementary items (showTick=true)
  onImagePress?: (imageUrl: string, index: number) => void; // Callback when image is clicked
}

const ComplementaryCard: React.FC<ComplementaryCardProps> = ({ complementaries, showCart = false, showTick = false, hasprice = true, expandTitle, hasSubTitle = true, expandSubTitle, expandOptions, marginB = 1, dividerHeight = 4, singleSelection = false, onSelectionChange, onTickSelectionChange, onImagePress }) => {
  const [expandedSections, setExpandedSections] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const isFirstRender = useRef(true);
  const itemsJustAddedFromCart = useRef<Set<string>>(new Set()); // Track items added via cart press

  // Ensure complementaries is always an array
  const safeComplementaries = Array.isArray(complementaries) ? complementaries : [];

  // Notify parent when selections or quantities change
  const notifyParent = () => {
    if (onSelectionChange) {
      const selectedItems = safeComplementaries
        .filter(com => {
          if (showTick) {
            return selectedIds.includes(com.id);
          } else {
            return (quantities[com.id] || 0) > 0;
          }
        })
        .map(com => ({
          id: String(com.id),
          quantity: showTick ? 1 : (quantities[com.id] || 0),
          price: com.price || 0,
          name: com.name || com.product_name || com.title || `Item ${com.id}`,
          image_url: com.image_url || com.images?.[0]?.url || com.images?.[0]?.uri || com.image || '',
          description: com.description || com.subTitle || '',
          subTitle: com.subTitle || com.description || ''
        }));
      onSelectionChange(selectedItems);
    }
  };

  // Watch for quantity changes and notify parent (only for extra items with prices)
  useEffect(() => {
    // Skip initial render to avoid notifying when component first mounts
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Only notify if onSelectionChange is provided (extra items, not complementary)
    if (onSelectionChange && !showTick) {
      // Filter out items that were just added from cart press (not yet incremented/decremented)
      const selectedItems = safeComplementaries
        .filter(com => {
          const qty = quantities[com.id] || 0;
          // Include item if it has quantity AND it's not in the "just added from cart" set
          return qty > 0 && !itemsJustAddedFromCart.current.has(String(com.id));
        })
        .map(com => ({
          id: String(com.id), // Ensure ID is a string for consistency
          quantity: quantities[com.id] || 0,
          price: Number(com.price) || 0, // Ensure price is a number
          name: com.name || com.product_name || com.title || `Item ${com.id}`,
          image_url: com.image_url || com.images?.[0]?.url || com.images?.[0]?.uri || com.image || '',
          description: com.description || com.subTitle || '',
          subTitle: com.subTitle || com.description || ''
        }));
      onSelectionChange(selectedItems);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quantities]);

  const toggleSection = () => setExpandedSections(!expandedSections);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      let updated: string[];

      if (singleSelection) {
        // Single selection mode: if clicking the same item, deselect it; otherwise, select only this item
        if (prev.includes(id)) {
          updated = []; // Deselect if clicking the same item
        } else {
          updated = [id]; // Select only this item (replace previous selection)
        }
      } else {
        // Multiple selection mode: toggle the item
        updated = prev.includes(id)
          ? prev.filter(item => item !== id)
          : [...prev, id];
      }

      // Notify parent with full details for complementary items
      if (onTickSelectionChange) {
        const selectedItems = safeComplementaries
          .filter(com => updated.includes(com.id))
          .map(com => ({
            id: String(com.id),
            name: com.name || com.product_name || com.title || `Item ${com.id}`,
            image_url: com.image_url || com.images?.[0]?.url || com.images?.[0]?.uri || com.image || ''
          }));
        setTimeout(() => onTickSelectionChange(selectedItems), 0);
      }

      // Also call notifyParent for backward compatibility
      setTimeout(() => notifyParent(), 0);
      return updated;
    });
  };

  const handleCartPress = (id: string) => {
    // When cart icon is clicked, initialize quantity to 1
    // Remove from "just added" set so it will notify parent immediately
    const itemId = String(id);
    itemsJustAddedFromCart.current.delete(itemId);
    setQuantities(prev => ({ ...prev, [id]: 1 }));
  };

  const handleIncrement = (id: string) => {
    // Remove from "just added" set since user is now actively changing quantity
    const itemId = String(id);
    itemsJustAddedFromCart.current.delete(itemId);
    setQuantities(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const handleDecrement = (id: string) => {
    // Remove from "just added" set since user is now actively changing quantity
    const itemId = String(id);
    itemsJustAddedFromCart.current.delete(itemId);
    setQuantities(prev => {
      const current = prev[id] || 0;
      if (current <= 0) {
        // If quantity is 0 or less, remove from quantities (goes back to cart icon)
        const updated = { ...prev };
        delete updated[id];
        return updated;
      } else {
        return { ...prev, [id]: current - 1 };
      }
    });
  };

  return (
    <View className='mt-5'>
      <TouchableOpacity activeOpacity={0.6} onPress={toggleSection} className='flex-row justify-between items-center'>
        <Typography size={16} weight='700' style={{ color: '#DADADA' }}>{expandTitle}</Typography>
        <Feather name={expandedSections ? "chevron-up" : "chevron-down"} size={24} color="#B5B5B5" />
      </TouchableOpacity>

      <Typography size={16} weight='400' style={{ color: '#B5B5B5', marginVertical: 8 }}>{expandSubTitle}</Typography>
      {expandOptions && <Typography size={16} weight='400' style={{ color: '#B5B5B5', marginBottom: 16 }}>{expandOptions}</Typography>}

      {expandedSections && safeComplementaries.map((com, index) => {
        const isLast = index === safeComplementaries.length - 1;
        const isSelected = selectedIds.includes(com.id);
        const quantity = quantities[com.id] || 0;

        return (
          <View
            key={com.id}
            style={{
              paddingBottom: dividerHeight * 4,
              marginBottom: isLast ? 0 : dividerHeight * 2,
              borderBottomWidth: isLast ? 0 : 0.3,
              borderBottomColor: "#292929",
            }}
          >
            <TouchableOpacity activeOpacity={0.6} onPress={() => toggleSelect(com.id)} className="flex-row items-center">
              {showTick && (
                <TouchableOpacity
                  activeOpacity={0.6}
                  onPress={() => toggleSelect(com.id)}
                  className={`h-6 w-6 mr-4 rounded-[4px] items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}
                >
                  {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  const imageUrl = com.image_url || com.images?.[0]?.url || com.images?.[0]?.uri || com.image || '';
                 
                  if (imageUrl && onImagePress) {
                    console.log('✅ Calling onImagePress with:', imageUrl);
                    onImagePress(imageUrl, index);
                  } else {
                    console.log('❌ Not calling onImagePress - imageUrl:', imageUrl, 'onImagePress:', !!onImagePress);
                  }
                }}
                activeOpacity={0.7}
              >
                <Image source={{ uri: com.image_url }} className='h-14 w-14 rounded-full mr-3' style={{ width: 56, height: 56 }} />
              </TouchableOpacity>
              <View className="flex-1 flex-row justify-between items-center">
                <View className="flex-1">
                  <Typography size={16} weight='400' style={{ color: '#ECECEC' }}>{com.name}</Typography>
                  {hasSubTitle && <Typography size={14}  weight='400' style={{marginRight: 20, color: '#B5B5B5',flexShrink:1 }}>{com.subTitle}</Typography>}
                  {hasprice && <Typography size={16} weight='600' style={{ color: '#DADADA', }}><Naira /> {formatNaira(com.price)}</Typography>}
                </View>
                {quantities[com.id] !== undefined ? (
                  <View className="h-[38px] bg-[#45454573] rounded-full w-[35%] flex-row justify-between items-center px-1">
                    <TouchableOpacity onPress={() => handleDecrement(com.id)}>
                      <View className='bg-[#1C1C1C] rounded-full p-1.5'>

                        <Feather name="minus" color={Colors.white.main} size={20} />
                      </View>
                    </TouchableOpacity>
                    <Typography size={16} weight='600' style={{ color: '#B5B5B5', fontFamily: 'Nunito' }}>
                      {quantity}
                    </Typography>
                    <TouchableOpacity onPress={() => handleIncrement(com.id)} className=''>
                      <View className='bg-[#1C1C1C] rounded-full p-1.5'>

                        <Feather name="plus" color={Colors.white.main} size={20} />
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : (
                  showCart && <TouchableOpacity onPress={() => handleCartPress(com.id)} className='bg-[#141414] p-2 rounded-full'>
                    <Feather name="plus" color={Colors.white.main} size={20} />
                    {/* <Image source={Icons.cart} className='h-6 w-6 object-cover' /> */}
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

export default ComplementaryCard;
