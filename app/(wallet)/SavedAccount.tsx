import Typography from '@/components/formatting/Typography'
import BlockUserModal from '@/components/modals/BlockUserModal'
import NotificationModal from '@/components/modals/NotificationModal'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import SavedCard from '@/components/wallets/SavedCard'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import useGetSavedCrads from '@/hooks/wallet/useGetSavedCrads'
import React, { useState } from 'react'
import { FlatList, View } from 'react-native'

const SavedAccount = () => {
    const [deleteShow, setDeleteShow] = useState(false)
    const [notiShow, setNotiShow] = useState(false)
    const { data: savedCards } = useGetSavedCrads()
    const onDelete = () => {
        setDeleteShow(false)

        setTimeout(() => {
            setNotiShow(true)
        }, 200)

        setTimeout(() => {
            setNotiShow(false)
        }, 1000)
    }

    return (
        <Wrapper>
            <TopHeader title="Saved accounts" otherStyle={{ paddingHorizontal: 0 }} />
            {/* 
       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 30}}>
             <View className='mt-5'>
                <Typography size={18} weight='500' color={Colors.white.dark} style={{marginBottom: 16}}>Cards</Typography>
                {savedBeneficiaries.slice(0,2).map((acc, index) => {
                    const lastElement = index === savedBeneficiaries.slice(0,2).length - 1
                    return(
                    <SavedCard onDelete={()=>setDeleteShow(true)} key={acc.accountNumber} isLast={lastElement} item={acc} showDeleteIcon={true}/>
                )})}
            </View>

            <View className='mt-5'>
                <Typography size={18} weight='500' color={Colors.white.dark} style={{marginBottom: 16}}>Bank accounts</Typography>
                {savedBeneficiaries.map((acc, index) => {
                    const lastElement = index === savedBeneficiaries.length - 1
                    return(
                    <SavedCard onDelete={()=>setDeleteShow(true)} key={acc.accountNumber} isLast={lastElement} item={acc} showDeleteIcon={true}/>
                )})}
            </View>
       </ScrollView> */}
            <FlatList data={savedCards?.data} ListEmptyComponent={<View className="flex-1 items-center justify-center place-items-center" ><Typography style={{ margin: "auto", flexShrink: 1 }} size={16} color={Colors.white.dark}>You have not saved any account</Typography></View>} renderItem={({ item, index }) => <SavedCard item={item} showDeleteIcon={false} isLast={index === savedCards?.data?.length - 1} />} />
            <BlockUserModal showClosBtn={true} title='Delete account' subTitle1='Are you sure you want to delete this saved account?' leftBtnText='Cancel' img={Icons.trash} rightBtnText='Delete' variant={'danger'} visible={deleteShow} onBlock={onDelete} onClose={() => setDeleteShow(false)} />
            <NotificationModal visible={notiShow} bgColor={'#7A271A'} desc={'Deleted successfully!'} />
        </Wrapper>
    );
};

export default SavedAccount;