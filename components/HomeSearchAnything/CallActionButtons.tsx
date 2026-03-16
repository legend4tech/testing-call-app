import { Colors } from '@/constants/Colors';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

interface CallActionButtonsProps {
    actionBtns: any[];
    onClick: (title: string) => void;
    showBackground?: boolean
    type?:string
}

const CallActionButtons: React.FC<CallActionButtonsProps> = ({ actionBtns,type, onClick, showBackground = true }) => {
    return (
        <View className='flex-row-full mx-auto '>
   

            <View className={`flex-row items-center w-[224px] h-[72px] justify-center ${showBackground ? 'bg-[#1d1d1d]' : ''} rounded-full`}>


                {actionBtns.map((btn, index) => {
                    const islast = index === actionBtns.length - 1
                    return (
                        <TouchableOpacity onPress={() => onClick(btn.title)} key={index} className={`flex-col ${btn.title==="End Call"?"bg-[#262626] rounded-full":""} items-center ${islast ? '' : 'mr-5'}`}>
                            <View className={`rounded-full w-[53px] h-[53px] flex-row items-center justify-center`}>
                                <View className='items-center gap-y-3'>

                                    {btn.icon}
                                    {type!=="callRequest"&&<Typography color={Colors.gray.medium2} size={14} weight='600'>{btn.title}</Typography>}
                                </View>
                            </View>
                        </TouchableOpacity>
                    )
                })}
                {/* </View> */}

             
                </View>
            {/* </LinearGradient> */}
        </View>
    )
}

export default CallActionButtons
