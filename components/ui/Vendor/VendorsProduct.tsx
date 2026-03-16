// import Typography from '@/components/formatting/Typography'
// import { products } from '@/data/dummyData'
// import { router } from 'expo-router'
// import React, { useState } from 'react'
// import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
// import AppTabs from '../AppTabs'
// import ProductCardWithoutCart from '../homeModules/ProductCardWithoutCart'

// const categories = [
//     {id: 1, label: "All"},
//     {id: 2, label: "Agriculture & food"},
//     {id: 3, label: "Personal care"},
//     {id: 4, label: "Phone"},
// ]
// const tabList = [
// 	{ label: "Bank transfer", value: 1,  },
// 	{ label: "Online Payment", value: 2, },
// 	{ label: "Credit/Debit card", value: 3, },
// ];
// const VendorsProduct = () => {
//     const [active, setActive] = useState(1)
//     const [selectedTab, setSelectedTab] = React.useState(1);

//     const leftColumn: any[] = []
//     const rightColumn: any[] = []

//     products.forEach((item, index) => {
//     if (index % 2 === 0) { 
//         leftColumn.push({ ...item, index })
//     } else {
//         rightColumn.push({ ...item, index })
//     }
//     })
//   return (
//     <View className='mt-4' style={{ flex: 1 }}>
//       <ScrollView horizontal showsHorizontalScrollIndicator={false} >
//         {categories.map(cat => (
//             <Pressable onPress={()=>setActive(cat.id)} key={cat.id} className={`mr-3 py-3 px-6 rounded-full`} style={active === cat.id ? styles.activeCat:styles.inActiveCat}>
//                 <Typography size={14} weight='600' style={{color: '#ECECEC'}}>{cat.label}</Typography>
//             </Pressable>
//         ))}
//       </ScrollView>
// 				<AppTabs tabList={tabList} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />

//       <View className="flex-row justify-between w-full mt-6">
//             <View className="w-[48%]"> 
//                 {leftColumn.map((item, idx) => ( 
//                     <ProductCardWithoutCart   
//                         width={"w-full"} 
//                         showProfile={false} 
//                         backgroundColor={'#141414'} 
//                         onPress={() => router.push('/(call)/VendorProfileProductView')} 
//                         key={idx} 
//                         data={item} 
//                         index={item.index} // Pass the correct index from the item object
//                         otherStyles={{marginRight: 8}}
//                     />
//                 ))}
//             </View>
//             <View className="w-[48%]"> 
//                 {rightColumn.map((item, idx) => ( 
//                     <ProductCardWithoutCart   
//                         width={"w-full"} 
//                         showProfile={false} 
//                         backgroundColor={'#141414'} 
//                         onPress={() => router.push('/(call)/VendorProfileProductView')} 
//                         key={idx} 
//                         data={item} 
//                         index={item.index} // Pass the correct index from the item object
//                         otherStyles={{marginRight: 8}}
//                     />
//                 ))} 
//             </View>
//       </View>
//     </View>
//   )
// }

// export default VendorsProduct

// const styles = StyleSheet.create({
//     activeCat:{
//         backgroundColor: 'rgba(0, 108, 96, 0.6)',
//         borderWidth: 1,
//         borderColor: '#00B4A0'
//     },
//     inActiveCat:{
//         backgroundColor: '#292929'
//     },
// })
import { products } from '@/data/dummyData'
import { router } from 'expo-router'
import React from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import AppTabs from '../AppTabs'
import ProductCardWithoutCart from '../homeModules/ProductCardWithoutCart'


const tabList = [
    { label: "All", value: 1,  },
    { label: "Agriculture & food", value: 2, },
    { label: "Personal care", value: 3, },
    { label: "Phone", value: 4, },
];
interface vendorType{
    param:string
}
const VendorsProduct = ({param}:vendorType) => {

    const [selectedTab, setSelectedTab] = React.useState(1);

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
    <ScrollView showsVerticalScrollIndicator={false} className='mt-4' style={{ }}>
     
				<AppTabs tabList={tabList} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />

      <View className="flex-row justify-between w-full mt-6 " style={{paddingBottom:200}}>
            <View className="w-[48%]"> 
                {leftColumn.map((item, idx) => ( 
                    <ProductCardWithoutCart   
                        width={"w-full"} 
                        showProfile={false}
                        backgroundColor={'#141414'}
                          onPress={() => router.push({pathname:'/(call)/VendorProfileProductView',params:{source:param?param:""}})}
                        key={idx} 
                        data={item} 
                        index={item.index} // Pass the correct index from the item object
                        otherStyles={{marginRight: 8}}
                    />
                ))}
            </View>
            <View className="w-[48%]"> 
                {rightColumn.map((item, idx) => ( 
                    <ProductCardWithoutCart   
                        width={"w-full"} 
                        showProfile={false} 
                        backgroundColor={'#141414'} 
                        onPress={() => router.push({pathname:'/(call)/VendorProfileProductView',params:{source:param?param:""}})} 
                        key={idx} 
                        data={item} 
                        index={item.index} // Pass the correct index from the item object
                        otherStyles={{marginRight: 8}}
                    />
                ))} 
            </View>
      </View>
    </ScrollView>
  )
}

export default VendorsProduct

const styles = StyleSheet.create({
    activeCat:{
        backgroundColor: 'rgba(0, 108, 96, 0.6)',
        borderWidth: 1,
        borderColor: '#00B4A0'
    },
    inActiveCat:{
        backgroundColor: '#292929'
    }, })
