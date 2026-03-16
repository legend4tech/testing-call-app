import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import { formatTimeandDate } from '@/helpers/utils/utils';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { EditIcon } from '../icons/EditIcon';
import { Naira } from '../icons/Naira';

interface ItemsCardProps {
    data: any;
    onEdit?: () => void;
    type?: string;
    onDeleteItem?: (id: string) => void;
}

const ItemsCard: React.FC<ItemsCardProps> = ({ data, onEdit, type, onDeleteItem }) => {

    return (
        <View className='mt-5 bg-[#141414] px-3 rounded-xl h-[145px]  flex-col justify-center'>
            <View className='flex-row justify-between items-start'>
                <View className='flex-row items-center'>
                    <Image source={{ uri: data?.images?.at(0)?.url ?? data?.icon_url}} className='w-[60px] h-[60px] rounded-full' style={{width:60,height:60}} />
                    <View className='ml-2'>
                        <Typography size={18} weight='500' color={Colors.white.light}>{data?.product?.product_name??data.name}</Typography>
                        <Typography size={14} weight='400' color={Colors.gray.medium2} style={{ paddingVertical: 4 }}>{data?.product?.description??data?.description}</Typography>
                        <View className='flex-row items-center'>
                            <Typography size={14} weight='400' color={Colors.white.dark}>{data?.groups?.length}{" "}groups</Typography>
                            <View className={`${data.status === 'Available' ? 'bg-[#00A2901A]' : 'bg-[#B423181A]'} px-2 ml-3 rounded-full flex-row justify-center items-center`}>
                                <Typography size={12} weight='600' color={data?.status === 'Available' ? '#006C60' : '#B42318'}>{data?.status}</Typography>
                            </View>
                        </View>
                    </View>
                </View>
                {type !== "category" && <Typography size={18} weight='500' color={Colors.white.light}><Naira />{data?.product?.price??data?.price}</Typography>}
            </View>
            <View className='bg-gray-900 h-[0.3px] my-2' />
            <View className='flex-row justify-between items-end'>
                <Typography size={14} weight='400' color={Colors.gray.medium2}>Updated {formatTimeandDate(data?.product?.updated_at??data?.updated_at)}</Typography>
                <View className='flex-row items-center'>
                    <TouchableOpacity onPress={onEdit} className='mr-7'>
                        <EditIcon height={20} width={20} color={Colors.white.dark} className="" />

                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDeleteItem?.(data.id)}>
                        <Image source={Icons.trash} className='h-6 w-6 opacity-70' />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

export default ItemsCard