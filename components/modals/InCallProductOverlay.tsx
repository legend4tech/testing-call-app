import AppButton from '@/components/buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import { formatNaira } from '@/helpers/utils/utils';
import useGetProductById from '@/hooks/products/useGetProductById';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Image, View } from 'react-native';
import Modal from 'react-native-modal';

export interface InCallProductData {
  product_name: string;
  price: number | string;
  image_url?: string | null;
  images?: ({ url?: string; uri?: string } | string)[];
  product_description?: string | null;
  store_id?: string;
  id?: string | number;
  complimentary_groups?: any[];
  extras_groups?: any[];
}

interface InCallProductOverlayProps {
  visible: boolean;
  onClose: () => void;
  senderName: string;
  productData: InCallProductData;
  storeName?: string;
}

const isCatalogProductId = (id: string | number | undefined): boolean =>
  typeof id === 'number' || (typeof id === 'string' && /^\d+$/.test(id));

const InCallProductOverlay: React.FC<InCallProductOverlayProps> = ({
  visible,
  onClose,
  senderName,
  productData,
  storeName,
}) => {
  const productId = productData.id ?? productData.store_id ?? `instant_${Date.now()}`;
  const imageFromPayload = (() => {
    if (productData.image_url && typeof productData.image_url === 'string') return productData.image_url;
    const imgs = productData.images;
    if (Array.isArray(imgs) && imgs.length > 0) {
      const first = imgs[0];
      if (typeof first === 'string') return first;
      if (first && typeof first === 'object') return (first as any).url || (first as any).uri || null;
    }
    return null;
  })();

  const shouldFetchImage = visible && !imageFromPayload && isCatalogProductId(productData.id);
  const { data: fetchedProduct } = useGetProductById(
    shouldFetchImage ? String(productData.id) : ''
  );

  const productImage = useMemo(() => {
    if (imageFromPayload) return imageFromPayload;
    const p = fetchedProduct?.data?.product ?? fetchedProduct?.data;
    if (p) {
      const first = p.images?.[0];
      return first?.url ?? first?.uri ?? (typeof first === 'string' ? first : null) ?? p.image_url ?? p.product_image_url ?? null;
    }
    return null;
  }, [imageFromPayload, fetchedProduct]);

  const price = typeof productData.price === 'string' ? parseFloat(productData.price) : productData.price;
  const displayStoreName = storeName || senderName;

  const handleView = () => {
    onClose();
    // Build product object for VendorProfileProductView (same format as buying from vendor store)
    const productForView = {
      id: productId,
      product_id: productId,
      product_name: productData.product_name,
      name: productData.product_name,
      price: price,
      description: productData.product_description,
      image_url: productImage,
      images: productImage ? [{ url: productImage }] : [],
      store_id: productData.store_id || '',
      store_name: displayStoreName,
      complimentary_groups: productData.complimentary_groups,
      extras_groups: productData.extras_groups,
    };
    router.push({
      pathname: '/(call)/VendorProfileProductView',
      params: {
        id: String(productId),
        product: JSON.stringify(productForView),
        storeName: displayStoreName,
        source: 'onCall',
      },
    });
  };

  return (
    <Modal
      useNativeDriver
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropOpacity={0.6}
      animationOutTiming={800}
    >
      <View className="flex-1 justify-center items-center">
        <View className="bg-[#141414] w-[97%] rounded-[20px] overflow-hidden shadow-2xl">
          {productImage ? (
            <Image
              source={{ uri: productImage }}
              className="h-[216px] w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="h-[216px] w-full bg-[#1F1F1F] items-center justify-center">
              <Image source={Icons.productImage} className="w-20 h-20 opacity-50" />
            </View>
          )}

          <View className={`px-4 ${productImage ? 'mt-3' : 'mt-7'}`}>
            <Typography size={14} weight="400" color={Colors.white.dark}>
              {displayStoreName}
            </Typography>
            <Typography size={20} weight="700" color={Colors.white.light} style={{ marginTop: 8 }}>
              {productData.product_name}
            </Typography>
            {productData.product_description && (
              <Typography size={14} weight="400" color={Colors.gray.medium}>
                {productData.product_description}
              </Typography>
            )}
            <Typography size={16} weight="500" color={Colors.white.light} style={{ marginTop: 8 }}>
              <Naira /> {formatNaira(price)}
            </Typography>
          </View>

          <View className="h-[76px] flex-row mb-6 justify-between items-center px-4">
            <AppButton
              variant="secondary"
              title="Reject"
              height={48}
              style={{ width: '48%' }}
              handlePress={onClose}
            />
            <AppButton
              variant="primary"
              title="View"
              height={48}
              style={{ width: '48%' }}
              handlePress={handleView}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default InCallProductOverlay;