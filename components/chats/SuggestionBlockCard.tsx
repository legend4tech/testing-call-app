import Icons from '@/constants/Icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { ContactCard } from '../ui/homeModules/ContactCard';
import { KitchenCard } from '../ui/homeModules/KitchenCard';
import ProductCard from '../ui/homeModules/ProductCard';

interface SuggestionBlockCard{
    data: any
}

const SuggestionBlockCard:React.FC<SuggestionBlockCard> = ({ data}) => {
const [quantities, setQuantities] = useState<{ [id: string]: number }>({})
    
  return (
    <>
        {data.contacts?.length > 0 && (
            <View className='bg-black-800 rounded-lg mt-3 px-3 pt-3'>
            <Typography size={16} weight='600' color='#F7F7F7' style={{marginBottom: 12}}>Contacts</Typography>
            {data.contacts.map((c: any, idx:number) => {
                const isLast = idx === data.contacts.length - 1
                return (
                <ContactCard key={idx} data={c} onlyChat={true} lastChild={isLast} dividerLineHeight={18} marginB={4}/>
            )})}
            </View>
        )}
        
        {data.stores?.length > 0 && (
            <View className='bg-black-800 rounded-lg mt-2 p-3'>
            <Typography size={16} weight='600' color='#F7F7F7'>Stores</Typography>
            {data.stores.map((s:any, idx:number) => {
                const isLast = idx === data.stores.length - 1
                return(
                <KitchenCard key={idx} data={s} lastChild={isLast} />
            )})}
            </View>
        )}

        {data.products?.length > 0 && (
            <View className='bg-black-800 rounded-lg mt-2 p-3'>
            <Typography size={16} weight='600' color='#F7F7F7' style={{marginBottom: 12}}>Products</Typography>
            <ScrollView horizontal>
                {data.products.map((p:any, idx: number) => (
                    <ProductCard firstImg={Icons.cart} backgroundColor={'#292929'} customHeight={120} secondImg={Icons.thumps} onAddToCart={() => {}} onIncrement={() => {}} onDecrement={() => {}} onPress={() => router.push('/(call)/VendorProfileProductView')} isProfile={true} key={idx} data={p} index={2} quantity={quantities[p.id] || 0} otherStyles={{marginRight: 8}}/> 
                ))}
            </ScrollView>
            </View>
        )}
    </>
  )
}


export default SuggestionBlockCard