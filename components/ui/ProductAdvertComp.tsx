import images from '@/constants/images'
import { Image, ImageBackground } from 'expo-image'
import React from 'react'
import { TouchableOpacity, View } from 'react-native'
import Typography from '../formatting/Typography'
import { CloseIcon } from '../icons/CloseIcon'
import { useAdvertDismiss } from './useAdvertDismiss'

const ProductAdvertComp = React.memo(({
  actionText,
  onActionBtnClick,
  handlePress,
  rightSpace = -140,
  bgColor,
  imageUrl = "https://res.cloudinary.com/dlmrfu7uw/image/upload/q_auto,f_webp/v1764858105/img_bg_wxa2vk.png",
  description = "Add your products, customers are calling.",
  title,
  description2 = "calling you're missing sales!",
  dismissId = 'advert:product-banner',
  scopeKey = '', // e.g., 'product-tab' or 'service-tab' to separate dismissal
}: {
  actionText?: string,
  bgColor?: string,
  description2?: string,
  onActionBtnClick?: () => void,
  description?: string,
  title?: string,
  imageUrl?: string,
  handlePress?: () => void,
  rightSpace?: number,
  dismissId?: string,
  scopeKey?: string,
}) => {
  const computedDismissKey = scopeKey ? `${dismissId}:${scopeKey}` : dismissId;
  const { dismissed, dismiss } = useAdvertDismiss(computedDismissKey);
  const onClose = () => {
    dismiss();
    handlePress?.();
  };

  if (dismissed) return null;

  return (
    <ImageBackground 
      source={{uri:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_800/fallingCoins_y8ymps.png"}}
      contentFit="cover"
      style={{
        height: 132,
        marginBottom: 0,
        marginTop: 24,
        borderRadius: 20,
        backgroundColor: bgColor || '#742736',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        paddingHorizontal: 12,
        paddingVertical: 12,
      }}
    >
         <Image 
        source={images.Group} 
        style={{
          width: 100, 
          height: 100,
         
        }}
        contentFit="cover"
      />
      {/* Left content with text */}
      <View style={{ flex: 1, gap: 8,position: 'absolute', top: 10, left: 10, justifyContent: 'space-between',flexDirection: 'row' }}>
        <View>

        
        <Typography size={17} weight="700" color="#FFFFFF" numberOfLines={1}>
          {title}
        </Typography>
        <Typography size={14} weight="400" color="#DADADA" numberOfLines={2}>
          {description}
        </Typography>
        <Typography size={14} weight="400" color="#DADADA" numberOfLines={2}>
        {description2}
        </Typography>
        <TouchableOpacity 
        onPress={onActionBtnClick}
          className='mt-4 bg-primary rounded-full px-4 py-2'
          style={{ alignSelf: 'flex-start' }}
        >
          <Typography size={14} weight="400" color="#DADADA" numberOfLines={1}>
            {actionText}
          </Typography>
        </TouchableOpacity>
        </View>
        <Image  source={{uri:imageUrl}} style={{width: 157, height: 133,position: 'absolute', top: -8, right: rightSpace}}/>
      </View>


         <Image 
        source={{uri:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/Group_jtioaw.png"}} 
        style={{
          width: 100, 
          height: 100,
         
        }}
        contentFit="cover"
      />

      {/* Right side - Group image */}
      <TouchableOpacity className="absolute top-2 right-2 z-10" onPress={onClose}>
        <CloseIcon stroke="#8F8F8F" width={22} height={22} />
      </TouchableOpacity>
     
    </ImageBackground>
  )
})

ProductAdvertComp.displayName = 'ProductAdvertComp'

export default ProductAdvertComp

