import Typography from '@/components/formatting/Typography'
import Icons from '@/constants/Icons'
import { products } from '@/data/dummyData'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { TouchableOpacity, ScrollView, StyleSheet, View } from 'react-native'
import ProductCard from '../homeModules/ProductCard'

const categories = [
    {id: 1, label: "All"},
    {id: 2, label: "Agriculture & food"},
    {id: 3, label: "Personal care"},
    {id: 4, label: "Phone"},
]

interface StoreProductProps{
    showCategorie?: boolean
}

const StoreProduct:React.FC<StoreProductProps> = ({showCategorie}) => {
    const [active, setActive] = useState(1)

    const leftColumn: any[] = []
    const rightColumn: any[] = []

    products.forEach((item, index) => {
    if (index % 2 === 0) {
        leftColumn.push({ ...item, index })
    } else {
        rightColumn.push({ ...item, index })
    }
    })
  return (
    <View>
      {showCategorie&&<ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.map(cat => (
            <TouchableOpacity activeOpacity={0.6} onPress={()=>setActive(cat.id)} key={cat.id} className={`mr-3 py-[14px] px-6 rounded-full`} style={active === cat.id ? styles.activeCat:styles.inActiveCat}>
                <Typography size={14} weight='600' style={{color: '#ECECEC'}}>{cat.label}</Typography>
            </TouchableOpacity>
        ))}
      </ScrollView>}

      <View className="flex-row justify-between w-full mt-6">
            <View className="w-[48%]"> 
                {leftColumn.map((item, idx) => ( 
                <ProductCard firstImg={Icons.editOutlined} secondImg={Icons.trash} onPress={() => router.push('/(call)/VendorProfileProductView')} isProfile={false} key={idx} data={item} index={item.index} quantity={0} /> 
                ))}
            </View>
            <View className="w-[48%]"> 
                {rightColumn.map((item, idx) => ( 
                <ProductCard firstImg={Icons.editOutlined} secondImg={Icons.trash} onPress={() => router.push('/(call)/VendorProfileProductView')} isProfile={false} key={idx} data={item} index={item.index} quantity={0} /> 
                ))} 
            </View>
      </View>
    </View>
  )
}

export default StoreProduct

const styles = StyleSheet.create({
    activeCat:{
        backgroundColor: 'rgba(0, 108, 96, 0.6)',
        borderWidth: 1,
        borderColor: '#00B4A0'
    },
    inActiveCat:{
        backgroundColor: '#292929'
    },
})