import Cuate from "@/assets/svgs/cuate.svg"
import Info from "@/assets/svgs/info-circle.svg"
import AppButton from '@/components/buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import { EditIcon } from "@/components/icons/EditIcon"
import ImageIcon from "@/components/icons/ImageIcon"
import { SearchIcon } from "@/components/icons/SearchIcon"
import BlockUserModal from '@/components/modals/BlockUserModal'
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet"
import ItemsCard from '@/components/ui/ItemsCard'
import MainSearchBar from '@/components/ui/MainSearchBar'
import ItemsCardSkeletonLoader from "@/components/ui/skeletonLoaders/ItemCardSkeletonLoader"
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from "@/constants/Colors"
import Icons from '@/constants/Icons'
import useGetProductCategories from "@/hooks/products/useGetProductCategories"
import { useStore } from "@/hooks/store/useStore"
import { router } from 'expo-router'
import React, { useState } from 'react'
import { FlatList, TouchableOpacity, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import TextLeft from "../../assets/svgs/textalign-left.svg"




const AllCategories = () => {
    const [itemId, setItemId] = useState("")
    const [showBackModal, setShowBackModal] = useState(false)

    const { data: productCategories, isPending } = useGetProductCategories()
    const productCats = productCategories?.data.categories
    const insets = useSafeAreaInsets();


    const { deleteProductCategory, isDeletingProductCategory } = useStore()
    const [visible, setVisible] = useState(false)
    const handleDelete = function (id: string) {
        deleteProductCategory(id)
    }

    return (
        <Wrapper useBottomSafeArea={false}>
            
            <View className="h-full w-full  flex-1 bg-primary">
                <View className='flex-row justify-between items-center '>
                    <View className="flex-row items-center">
                        <TopHeader title='Categories' otherStyle={{ paddingHorizontal: 0 }} />
                    </View>
                    <TouchableOpacity onPress={() => setVisible((prev) => (!prev))} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                        <Info />
                    </TouchableOpacity>
                </View>


                <FlatList stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 200,flexGrow:1 }} ListFooterComponent={isPending ? <ItemsCardSkeletonLoader/>: null}
                    ListHeaderComponent={<View className="py-2">

                        <MainSearchBar placeholder='Search category' sufixElement={<SearchIcon width={24} height={24} color={Colors.gray.medium} />} />
                    </View>} data={productCats} ListEmptyComponent={<View className="justify-center place-items-center flex-1 items-center"><Typography style={{ margin: "auto" }} color={Colors.white.dark}>The category your products belong to will appear here. </Typography></View>} renderItem={({ item }) => <ItemsCard key={item.id} data={item} type="category" onEdit={() => router.push({ pathname: "/(product)/AddCategory", params: { categoryItem: JSON.stringify(item) } })} onDeleteItem={(id) => { setItemId(id); setShowBackModal(true) }} />
                    } />

                <BlockUserModal isLodingLeftButton={isDeletingProductCategory} visible={showBackModal} title='Delete Category' showClosBtn={true} onCancel={() => {
                    if (itemId) {
                        handleDelete(itemId)
                        // setShowBackModal(false)
                    }
                }}
                    img={Icons.trash} onBlock={() => { setShowBackModal(false); router.push("/(product)/EditItem") }} onClose={() => setShowBackModal(false)}
                    subTitle1='Deleting this category will remove it from your store permanently. If you plan to restock later, consider updating item status as out of stock instead.'
                    subTitle2='Are you sure you want to delete this item?' leftBtnText='Delete' rightBtnText='Update status' variant={"primary"} />
            </View>
            <BottomSheetModal visible={visible} scrollable={true} onClose={() => setVisible(false)} snapPoints={["80"]} header={<Typography color={Colors.white.dark} size={20} weight="700">About categories</Typography>}>
                <View className="justify-center items-center mt-12 mb-6">
                    <Cuate />
                </View>
                <Typography size={16} color={Colors.white.light2} style={{ marginBottom: 0 }}>Categories help you organize products into broader themes, making it easier for customers to browse and discover what they need.</Typography>
                <Typography size={16} color={Colors.white.light2} style={{ marginBottom: 18 }}> For example, a category called Food might include products like rice, soups, and snacks</Typography>
                <Typography size={16} color={Colors.white.light2} style={{ marginBottom: 7 }}> A single product can appear in multiple categories, ensuring it’s visible wherever shoppers are likely to look. You can choose from our custom categories or create your own; each one will be discoverable by visitors to your store.</Typography>
                <Typography size={16} color={Colors.white.light2} style={{ marginBottom: 7 }}> When creating a category, you’ll:</Typography>
                <View className="flex-row gap-x-2 mb-2">
                    <EditIcon stroke={"#8F8F8F"} />
                    <Typography size={16} color={Colors.white.light2} > Name the category</Typography>
                </View>
                <View className="flex-row gap-x-2 mb-2">
                    <TextLeft opacity={0.6} />
                    <Typography size={16} color={Colors.white.light2} > Write a short description</Typography>
                </View>
                <View className="flex-row gap-x-2 pb-40">
                    <ImageIcon stroke={"#8F8F8F"} />
                    <Typography size={16} color={Colors.white.light2} > Add an image to represent it</Typography>
                </View>

            </BottomSheetModal>




            <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>

                <AppButton isLoading={false} title="Create new category" height={56} handlePress={() => router.push("/(product)/AddCategory")} />
            </View>
        </Wrapper>
    )
}

export default AllCategories
