/* eslint-disable no-unused-expressions */
import { AdditionalItemModal } from '@/components/modals/product/AdditionalItemModal';
import { DeleteModal } from '@/components/modals/DeleteModal';
import AdditionalItems from '@/components/ui/AdditionalItems';
import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet';
import ExtraAndComplementaryProductStore from '@/components/bottomsheet/ExtraAndComplementaryProductStore';
import SendProductSheet from '@/components/bottomsheet/SendProductSheet';
import AppButton from '@/components/buttons/AppButton';
import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import SendProductToBuyerModal from '@/components/modals/SendProductToBuyerModal';
import AppPicker, { PickerOption } from '@/components/ui/AppPicker';
import GradientText from '@/components/ui/GradientText';
import TextDescription from '@/components/ui/TextDescription';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import images from '@/constants/images';
import { useCall } from '@/contexts/CallContext';
import { productStatus } from '@/data/dummyData';
import { getObject, removeStoredItem, setObject } from '@/helpers/utils/appmmkvStorage';
import showToast from '@/helpers/utils/showToast';
import useGetProductCategories from '@/hooks/products/useGetProductCategories';
import { useStore } from '@/hooks/store/useStore';
import { pickBannerImage } from '@/hooks/useImage';
import { getCallIdByChannel, sendInstantProductInCall } from '@/services/callServices';
import { Entypo, FontAwesome6, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { categoryType } from './AddProduct';

const dummyParticipant = [
  { id: 1, name: 'Stephanie Sunday', pics: images.avatar },
  { id: 2, name: "Oma's Kitchen", pics: images.avatar1 },
  { id: 3, name: 'Peace transit', pics: images.avatar2 },
  { id: 4, name: 'Destiny Chukwu', pics: images.avatar3 },
  { id: 5, name: 'Mavis Kitchen', pics: images.avatar4 },
  { id: 6, name: 'David Sunday', pics: images.avatar5 },
];

const CallInstantProduct = () => {
  const { callDuration } = useCall();
  const { storeInfo } = useSelector((state: RootState) => state.user);
  const queryClient = useQueryClient();
  const goBack = () => router.back();
  const [descError, setDescError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isDeleteImage, setIsDeleteImage] = useState(false);
  const [selectedImg, setSelectedImg] = useState('');
  const [isSelected, setIsSelected] = useState(false);
  const [sendProductShow, setSendProductShow] = useState(false);
  const [categoryDropDown, shoowCategoryDropDown] = useState(false);
  const [showAdditionalItemModal, setShowAdditionalItemModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(null);
  const [category, setCategory] = useState<categoryType>({ name: 'Select category', id: '' });
  const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);
  const [complementaryItems, setComplementaryItems] = useState<any[] | undefined>();
  const [extraItems, setExtraItems] = useState<any[] | undefined>();
  const [deleteExtra, setDeleteExtra] = useState(false);
  const [deleteComplimentaryItems, setDeleteComplimentaryItems] = useState(false);
  const [productImgs, setProductImgs] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const params = useLocalSearchParams<{
    title?: string;
    source?: string;
    channel_id?: string;
    recipient_id?: string;
    store_id?: string;
  }>();
  const { title, source, channel_id, recipient_id, store_id: storeIdParam } = params;
  // Debug: store_id can be string or string[] (expo-router quirk)
  const storeIdParamResolved = Array.isArray(storeIdParam) ? storeIdParam[0] : storeIdParam;
  const [isSendProductModalVisible, setIsSendProductModalVisible] = useState(false);
  const [fullReview, setFullReview] = useState(false);

  const { storeGroups } = useStore();
  const { data: productCategories } = useGetProductCategories();
  const productCats = useMemo(() => productCategories?.data?.categories, [productCategories?.data?.categories]);
  const groupsWithItems = storeGroups?.data?.groups || [];

  // Sync selectedGroups with category when category is set (e.g. from storeFormData or picker save)
  React.useEffect(() => {
    if (category?.id && category.name !== 'Select category') {
      setSelectedGroups([category]);
    } else {
      setSelectedGroups([]);
    }
  }, [category?.id, category?.name]);

  const { control, watch } = useForm();
  const productName = watch('product_name');
  const productPrice = watch('product_price');
  const productDesc = watch('prod_description');

  // Load complementary and extras from storage when returning from AddComplementary/AddExtra
  useFocusEffect(
    useCallback(() => {
      const compData = getObject('complementaryItem');
      const extrasData = getObject('extras');
      if (compData !== undefined && compData !== null) {
        setComplementaryItems(Array.isArray(compData) ? compData : []);
      }
      if (extrasData !== undefined && extrasData !== null) {
        setExtraItems(Array.isArray(extrasData) ? extrasData : []);
      }
    }, [])
  );

  // Refetch categories when returning from AddCategory
  React.useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['productCategory'] });
  }, []);

  // Debug: log call context and raw params when on call
  React.useEffect(() => {
    if (source === 'onCall') {
      console.log('[InstantProduct] Call context:', {
        rawParams_store_id: params.store_id,
        store_id_param: storeIdParam,
        store_id_param_type: typeof storeIdParam,
        store_id_param_isArray: Array.isArray(storeIdParam),
        storeIdParamResolved,
        storeInfo_id: storeInfo?.id ?? '(null)',
        effectiveStoreId: (storeIdParamResolved || storeInfo?.id) || '(none)',
      });
    }
  }, [source, params.store_id, storeIdParam, storeIdParamResolved, storeInfo?.id]);

  const userPayload = {
    product_name: productName,
    category_id: category.id,
    price: Number(productPrice),
    description: productDesc,
    status: selectedStatus?.value,
  };

  const selectImages = async () => {
    const result = await pickBannerImage();
    if (result && !result.canceled && result.assets?.length > 0) {
      setProductImgs((prev) => [...prev, result.assets[0]]);
    }
  };

  const handleSelectImage = (img: string) => {
    setIsDeleteImage(true);
    setSelectedImg(img);
  };

  const handlePreview = function () {
    router.push({
      pathname: '/(product)/ProductPreview',
      params: { product: JSON.stringify({ userPayload, productImgs }), source: 'onCall' },
    });
  };

  const handleMoalDisplay = () => {
    setIsSendProductModalVisible(true);
    setFullReview(true);
    const timer = setTimeout(() => setFullReview(false), 1000);
    return () => clearTimeout(timer);
  };

  // Build complementary groups for display (from complementaryItems + storeGroups)
  const complementaryGroupsData = useMemo(() => {
    if (!complementaryItems || !Array.isArray(complementaryItems) || complementaryItems.length === 0) return [];
    const result: any[] = [];
    complementaryItems.forEach((item: any) => {
      const groupId = item.compItems?.[0]?.id;
      if (!groupId) return;
      const group = groupsWithItems.find(
        (g: any) => String(g.id) === String(groupId) || Number(g.id) === Number(groupId)
      );
      if (group) result.push({ ...group, minNum: item.minNum ?? 0, maxNum: item.maxNum ?? 1 });
    });
    return result;
  }, [complementaryItems, groupsWithItems]);

  // Build extras groups for display (from extraItems + storeGroups)
  const extrasGroupsData = useMemo(() => {
    if (!extraItems || !Array.isArray(extraItems) || extraItems.length === 0) return [];
    const result: any[] = [];
    extraItems.forEach((item: any) => {
      const groupId = item.id;
      const group = groupsWithItems.find(
        (g: any) => String(g.id) === String(groupId) || Number(g.id) === Number(groupId)
      );
      if (group) result.push(group);
    });
    return result;
  }, [extraItems, groupsWithItems]);

  // Transform to API format: complimentary and extras
  const buildComplimentaryPayload = useCallback((): { group_name: string; min_selections: number; max_selections: number; items: { name: string; price: number }[] }[] | null => {
    if (!complementaryItems || complementaryItems.length === 0) return null;
    const result = complementaryItems
      .map((item: any) => {
        const groupId = item.compItems?.[0]?.id;
        if (!groupId) return null;
        const group = groupsWithItems.find(
          (g: any) => String(g.id) === String(groupId) || Number(g.id) === Number(groupId)
        );
        if (!group) return null;
        const products = group.products || [];
        const services = group.services || [];
        const allItems = [...products, ...services];
        const items = allItems.map((p: any) => ({
          name: String(p.product_name || p.service_name || p.name || 'Item'),
          price: Number(p.price) || 0,
        }));
        return {
          group_name: String(group.name || 'Group'),
          min_selections: Number(item.minNum) ?? 0,
          max_selections: Number(item.maxNum) ?? 1,
          items,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
    return result.length > 0 ? result : null;
  }, [complementaryItems, groupsWithItems]);

  const buildExtrasPayload = useCallback((): { group_name: string; min_selections: number; max_selections: number; items: { name: string; price: number }[] }[] | null => {
    if (!extraItems || extraItems.length === 0) return null;
    const result = extraItems
      .map((item: any) => {
        const group = groupsWithItems.find(
          (g: any) => String(g.id) === String(item.id) || Number(g.id) === Number(item.id)
        );
        const products = group?.products || item.products || [];
        const services = group?.services || item.services || [];
        const allItems = [...products, ...services];
        const items = allItems.map((p: any) => ({
          name: String(p.product_name || p.service_name || p.name || 'Item'),
          price: Number(p.price) || 0,
        }));
        return {
          group_name: String(item.name || group?.name || 'Extras'),
          min_selections: 0,
          max_selections: items.length,
          items,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
    return result.length > 0 ? result : null;
  }, [extraItems, groupsWithItems]);

  const handleSendToBuyerOnCall = async () => {
    if (!recipient_id || !channel_id) {
      if (__DEV__) console.warn('[InstantProduct] Missing call context:', { recipient_id: !!recipient_id, channel_id: !!channel_id });
      showToast('error', 'Missing call context. Please try again.');
      return;
    }

    // Use store from call params (call context) when on call - this is the store that was called
    const effectiveStoreId = (source === 'onCall' && storeIdParamResolved) ? storeIdParamResolved : storeInfo?.id;
    if (!effectiveStoreId) {
      console.warn('[InstantProduct] No store:', { source, storeIdParam, storeIdParamResolved, storeInfoId: storeInfo?.id });
      showToast('error', 'Store not found. Please set up your store first.');
      return;
    }

    setIsSending(true);
    try {
      // Verify store exists before sending (avoids FK violation)
      try {
        const { apiCall } = await import('@/helpers/utils/request');
        const storeRes = await apiCall(`/stores/${effectiveStoreId}`, 'GET');
        if (!storeRes?.success || !storeRes?.data) {
          if (__DEV__) console.warn('[InstantProduct] Store verification failed:', effectiveStoreId);
          showToast('error', 'Your store could not be found. Please go to Account and refresh your store.');
          return;
        }
      } catch (storeErr: any) {
        if (__DEV__) console.warn('[InstantProduct] Store fetch error:', storeErr?.response?.status, effectiveStoreId);
        if (storeErr?.response?.status === 404) {
          showToast('error', 'Your store could not be found. Please go to Account and refresh your store.');
        } else {
          showToast('error', 'Could not verify store. Please try again.');
        }
        return;
      }

      const complimentary = buildComplimentaryPayload();
      const extras = buildExtrasPayload();
      const categoryName =
        category.name && category.name !== 'Select category' ? category.name : 'Instant product';

      const callId = await getCallIdByChannel(channel_id);
      const effectiveCallId = callId || channel_id;

      const payload = {
        channel_id,
        call_id: effectiveCallId,
        recipient_id,
        store_id: effectiveStoreId,
        product_name: productName!,
        price: Number(productPrice) || 0,
        product_description: productDesc || null,
        category_name: categoryName,
        save_to_db: isSelected,
        complimentary: complimentary && complimentary.length > 0 ? complimentary : null,
        extras: extras && extras.length > 0 ? extras : null,
      };
      if (__DEV__) console.log('[InstantProduct] Sending payload:', JSON.stringify(payload, null, 2));

      await sendInstantProductInCall(payload);
      showToast('success', 'Product sent to buyer');
      setSendProductShow(false);
      router.back();
    } catch (error: any) {
      const res = error?.response?.data;
      const status = error?.response?.status;
      const rawMsg =
        (typeof res?.message === 'string' ? res.message : null) ??
        res?.error ??
        (Array.isArray(res?.errors) ? res.errors.join(', ') : null) ??
        error?.message ??
        'Failed to send product';
      const msg =
        rawMsg.includes('products_store_id_fkey') || rawMsg.includes('foreign key constraint')
          ? 'Your store could not be found. Please go to Account and refresh your store, then try again.'
          : rawMsg.includes('Invalid call_id') || rawMsg.includes('no matching call')
            ? 'Call session expired. Please ensure you are still on an active call.'
            : rawMsg;

      // Console log backend error for debugging
      console.error('[InstantProduct] Backend error:', {
        status,
        message: rawMsg,
        responseData: res,
        fullError: error?.message,
      });
      if (res) {
        console.error('[InstantProduct] Backend response body:', JSON.stringify(res, null, 2));
      }

      showToast('error', String(msg));
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteAdditionalItem = async (title: string) => {
    try {
      if (title === 'extras') {
        setExtraItems([]);
        removeStoredItem('extras');
        setObject('extras', []);
      } else if (title === 'complementaryItem') {
        setComplementaryItems([]);
        removeStoredItem('complementaryItem');
        setObject('complementaryItem', []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteExtra(false);
      setDeleteComplimentaryItems(false);
    }
  };

  const disable = !productName || !productDesc || !productPrice;

  return (
    <Wrapper paddingH={16} useBottomSafeArea={!source}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View
          className="h-full w-full py-[10px] flex-1 bg-primary"
          style={{
            borderTopLeftRadius: source === 'onCall' ? 20 : 0,
            borderTopRightRadius: source === 'onCall' ? 20 : 0,
            paddingHorizontal: source === 'onCall' ? 10 : 0,
          }}
        >
          <TopHeader
            title={Array.isArray(title) ? title[0] : title ?? 'Instant product'}
            otherStyle={{ paddingHorizontal: 0, paddingBottom: 12 }}
          />

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
            keyboardShouldPersistTaps="handled"
          >
            <FormField
              rules={{ required: 'product name is required' }}
              control={control}
              name="product_name"
              placeholder="Enter product name"
              label="Product name"
              viewStyle={{ marginTop: 26 }}
            />
            <FormField
              rules={{ required: 'product price"is required' }}
              control={control}
              name="product_price"
              surfixText={source !== 'chat' && <Naira strokeWidth={1.5} color={Colors.gray.medium} height={13.33} width={13.33} />}
              prefixText={source === 'chat' && <Naira color="#8F8F8F" />}
              placeholder="Enter product price"
              label="Product price"
              viewStyle={{ marginTop: 20 }}
              keyboardType="numeric"
            />

            <View className="mt-5">
              <TextDescription
                control={control}
                title="Product description (optional)"
                editable={true}
                name="prod_description"
                maxChar={250}
              />
            </View>

            {/* Product category - always visible, like AddProduct */}
            <ClickDropdownSheet
              onClick={() => shoowCategoryDropDown(true)}
              mgTop={20}
              bgColor={Colors.black.medium}
              title="Product category"
              selectedVal={category?.name ?? 'Select category'}
              placeholder="Select category"
            />

            <Pressable onPress={() => setShowDetails(!showDetails)} className="flex-row justify-between items-center mt-8">
              <Typography size={16} weight="500" style={{ color: Colors.white.light }}>
                More details (Optional)
              </Typography>
              <Entypo name={showDetails ? 'chevron-small-up' : 'chevron-small-down'} size={24} color={Colors.white.light} />
            </Pressable>

            {showDetails && (
              <View>
                <View>
                  <Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginTop: 20 }}>
                    Image (Optional)
                  </Typography>
                  <View className="flex-row items-center">
                    <Pressable
                      onPress={selectImages}
                      className="h-20 w-20 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center"
                    >
                      <Image source={Icons.image} className="w-5 h-5" />
                    </Pressable>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row items-center">
                        {productImgs.map((img, index) => (
                          <Pressable key={index} className="relative">
                            <Image
                              source={{ uri: img.uri }}
                              style={{ width: 80, height: 80, borderRadius: 10, margin: 5 }}
                              resizeMode="cover"
                            />
                            <Pressable
                              onPress={() => handleSelectImage(img.uri)}
                              style={{ position: 'absolute', right: 8, top: 8 }}
                              className="h-4 w-4 bg-[#6A6A6A] rounded-full flex-row justify-center items-center"
                            >
                              <Ionicons name="close-sharp" size={14} color="white" />
                            </Pressable>
                          </Pressable>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                  <Typography size={14} weight="400" color={Colors.gray.medium}>
                    The first picture is the main product image. Drag to reorder.
                  </Typography>
                  <Typography size={12} weight="600" color="#DC6803" style={{ marginTop: 6, marginBottom: 5 }}>
                    Png, Jpg format <Text>•</Text> Max. 5MB
                  </Typography>
                </View>
                <AppPicker
                  placeholder="Product Status"
                  label="Product Status"
                  viewStyle={{ marginTop: 20 }}
                  options={productStatus}
                  selectedValue={selectedStatus}
                  onValueChange={setSelectedStatus}
                />
              </View>
            )}

            {/* Additional items - Extras and Complementary */}
            {(complementaryGroupsData.length > 0 || extrasGroupsData.length > 0) && (
              <Typography size={20} weight="500" color={Colors.white.light} style={{ marginVertical: 20 }}>
                Additional items
              </Typography>
            )}
            {extrasGroupsData.length > 0 && (
              <AdditionalItems
                heading="Extras"
                data={extrasGroupsData}
                onEdit={() => {
                  setShowAdditionalItemModal(false);
                  router.push('/(product)/AddExtra');
                }}
                onDelete={() => setDeleteExtra(true)}
              />
            )}
            {complementaryGroupsData.length > 0 && (
              <AdditionalItems
                heading="Complementary"
                data={complementaryGroupsData}
                onEdit={(item) => {
                  setShowAdditionalItemModal(false);
                  const compItem = complementaryItems?.find((c: any) => {
                    const cid = c.compItems?.[0]?.id;
                    return String(cid) === String(item.id) || Number(cid) === Number(item.id);
                  });
                  const selectedGroupsData = compItem?.compItems?.map((ci: any) => ({
                    id: String(ci.id),
                    name: groupsWithItems.find((g: any) => String(g.id) === String(ci.id))?.name || '',
                  })) || [{ id: String(item.id), name: item.name }];
                  router.push({
                    pathname: '/(product)/AddComplementary',
                    params: {
                      editComplementary: JSON.stringify({
                        groupId: item.id,
                        groupName: item.name,
                        selectedGroups: selectedGroupsData,
                        minNum: compItem?.minNum ?? 0,
                        maxNum: compItem?.maxNum ?? 1,
                      }),
                    },
                  });
                }}
                onDelete={() => setDeleteComplimentaryItems(true)}
              />
            )}
          </ScrollView>
        </View>

        <SendProductSheet
          participant={dummyParticipant}
          title="Who are you sending to?"
          rightText="Send to buyer"
          visible={sendProductShow}
          onClose={() => setSendProductShow(false)}
        />
        <SendProductToBuyerModal
          visible={isSendProductModalVisible}
          onClose={() => setIsSendProductModalVisible(false)}
          title="Review cart"
          isFullReview={fullReview}
          onReviewCart={() => {
            setIsSendProductModalVisible(false);
            router.push('/(chats)/IncomingOrder');
          }}
          content="You received a cart from Stephanie Sunday. Review their cart, confirm the availability of the items and send back to them so they can pay and complete the order"
        />

        <AdditionalItemModal
          visible={showAdditionalItemModal}
          onClose={() => setShowAdditionalItemModal(false)}
        />

        {/* Delete confirmation modals */}
        <DeleteModal
          visible={deleteExtra}
          onClose={() => setDeleteExtra(false)}
          onDelete={() => handleDeleteAdditionalItem('extras')}
          title="Delete extras?"
          description="This will remove all extras from your product. This action cannot be undone."
        />
        <DeleteModal
          visible={deleteComplimentaryItems}
          onClose={() => setDeleteComplimentaryItems(false)}
          onDelete={() => handleDeleteAdditionalItem('complementaryItem')}
          title="Delete complementary items?"
          description="This will remove all complementary items from your product. This action cannot be undone."
        />

        {/* Category picker - ExtraAndComplementaryProductStore with product categories */}
        <ExtraAndComplementaryProductStore
          visible={categoryDropDown}
          onClose={() => shoowCategoryDropDown(false)}
          title="Select product category"
          data={productCats || []}
          selectedGroups={selectedGroups}
          setSelectedGroups={setSelectedGroups}
          singleSelection={true}
          addcategory={true}
          showImage={true}
          source="add_product"
          isCreateGroup={false}
          onSelect={(selected) => setCategory(selected)}
          actionButtonTitle="Add category"
          onActionButtonPress={() => {
            shoowCategoryDropDown(false);
            router.push('/(product)/AddCategory');
          }}
          customBtn={
            <AppButton
              isLoading={false}
              disabled={selectedGroups.length === 0}
              handlePress={() => {
                if (selectedGroups.length > 0) setCategory(selectedGroups[0]);
                shoowCategoryDropDown(false);
              }}
              title="Save"
              style={{ paddingHorizontal: 12 }}
              height={56}
            />
          }
        />

        <View className="relative pb-4 pt-2">
          <BlurView
            intensity={70}
            tint="dark"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(14, 14, 14, 0.01)',
            }}
          />

          <View className="flex-row justify-between items-center px-4">
            <TouchableOpacity
              onPress={() => setShowAdditionalItemModal(true)}
              className="flex-row items-center mb-3 mt-2"
            >
              <FontAwesome6 name="add" size={20} color="#006C60" />
              <GradientText text="Additional items" size={14} weight="500" containerStyle={{ marginLeft: 8 }} />
            </TouchableOpacity>

            <View className="flex-row items-center">
              <Pressable
                disabled={false}
                onPress={() => setIsSelected(!isSelected)}
                className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#ECECEC]'}`}
              >
                {isSelected && <MaterialIcons name="done" size={16} color="white" />}
              </Pressable>
              <Typography size={16} weight="500" color={Colors.white.light}>
                Save to store
              </Typography>
            </View>
          </View>
          <View className="h-[76px] flex-row justify-between items-center px-3">
            <AppButton
              variant="secondary"
              disabled={disable}
              title="See preview"
              height={56}
              style={{ width: '49%' }}
              handlePress={handlePreview}
            />
            <AppButton
              isLoading={isSending}
              disabled={disable || isSending}
              handlePress={() => {
                if (source === 'chat') handleMoalDisplay();
                else if (source === 'onCall') handleSendToBuyerOnCall();
                else setSendProductShow(true);
              }}
              title="Send to buyer"
              style={{ width: '49%' }}
              height={56}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Wrapper>
  );
};
export default CallInstantProduct;
