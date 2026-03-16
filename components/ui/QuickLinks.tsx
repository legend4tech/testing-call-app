import { Colors } from '@/constants/Colors'

import { RootState } from '@/redux/store'

import { router } from 'expo-router'

import React, { useRef } from 'react'

import { TouchableOpacity, View } from 'react-native'

import { useSelector } from 'react-redux'

import Typography from '@/components/formatting/Typography'



interface QuickLinksProps{

    title: string

    links: any[]

    otherStyles?: any;

    marginTop?: number

}



  

const QuickLinks:React.FC<QuickLinksProps> = ({title, links, otherStyles, marginTop}) => {

    const { userInfo } = useSelector((state: RootState) => state.user);

    const filteredLinks = userInfo?.store_id ? links.slice(1) : links;

    const isProcessingRef = useRef(false);

    

    const handleClick = function(url:string){

        if (isProcessingRef.current) return;

        

        isProcessingRef.current = true;

        router.push(url as any);

        

        setTimeout(() => {

            isProcessingRef.current = false;

        }, 500);

    }

    

    return (

        <View style={[otherStyles, {marginTop: marginTop, paddingHorizontal: 16}]}>

            <Typography size={20} weight="700" color={Colors.white.mediumLight} style={{fontFamily:'Nunito', marginBottom: 16}}>{title}</Typography>

            {filteredLinks.map((link, idx) => {

                const isLast = idx === links.length - 1

                return (

                    <TouchableOpacity activeOpacity={0.7} onPress={()=>handleClick(link.url)} key={`quicklink-idx-${idx}-${link?.url || link?.label || `no-id-${idx}`}`} className={`flex-row items-center ${isLast?'':'border-b-[0.3px] border-b-gray-900 mb-3 pb-3'}`}>

                        <link.icon/>

                        <Typography size={16} weight='500' color={Colors.white.light} style={{marginLeft: 12}}>{link.label}</Typography>

                    </TouchableOpacity>

                )

            })}

        </View>

    )

}



export default QuickLinks


