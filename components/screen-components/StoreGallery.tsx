import { Pressable, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";

import { SafeAreaView } from "react-native-safe-area-context";
// import VideoPost from "./VideoPost";
// import ProductList from "./ProductList";
import { productType } from "@/helpers/types/store/store.types";
import { refetchBus } from "@/helpers/utils/refetchBus";
import { useUser } from "@/hooks/useUserFunctions";
import Typography from '@/components/formatting/Typography';

const StoreGallery = () => {
  const { getStoreProducts } = useUser();
  const [refreshKey, setRefreshKey] = useState(0);
	const [currentTab, setCurrentTab] = useState<string>("Posts");
  const [storeProducts, setStoreProducts] = useState<productType[]>([])

  useEffect(() => {
    const unsubscribe = refetchBus.subscribe('product-list', () => {
      setRefreshKey(prev => prev + 1);
    });

    return () => unsubscribe();
  }, []);
  // useEffect(() => {
  //   const getProducts = async() => {
  //     const res = await getStoreProducts();
  //     if(res) setStoreProducts(res);
  //   }
  //   getProducts();
  // }, [refreshKey])
	return (
		<SafeAreaView style={{ paddingHorizontal: 16 }}>
			<View className="flex-row w-full gap-8 items-center">
				<Pressable onPress={() => setCurrentTab("Posts")} className={currentTab === "Posts" ? "border-b-2 pb-1 border-b-[#ececec]" : ""}>
					<Typography size={18} weight={currentTab === "Posts" ? "700" : "600"} color={currentTab === "Posts" ? "#ECECEC" : "#B5B5B5"}>
						Posts
					</Typography>
				</Pressable>
				<Pressable onPress={() => setCurrentTab("Catalogue")} className={currentTab === "Catalogue" ? "border-b-2 pb-1 border-b-[#ececec]" : ""}>
					<Typography size={18} weight={currentTab === "Catalogue" ? "700" : "600"} color={currentTab === "Catalogue" ? "#ECECEC" : "#B5B5B5"}>
						Catalogue
					</Typography>
				</Pressable>
				<Pressable onPress={() => setCurrentTab("Drafts")} className={currentTab === "Drafts" ? "border-b-2 pb-1 border-b-[#ececec]" : ""}>
					<Typography size={18} weight={currentTab === "Drafts" ? "700" : "600"} color={currentTab === "Drafts" ? "#ECECEC" : "#B5B5B5"}>
						Drafts
					</Typography>
				</Pressable>
			</View>
			{currentTab === "Posts" && (
				<View>
					{/* <VideoPost /> */}
				</View>
			)}
			{currentTab === "Catalogue" && (
				<View>
					{/* <ProductList allProducts={storeProducts} /> */}
				</View>
			)}
			{currentTab === "Drafts" && (
				<View>
					{/* <VideoPost /> */}
				</View>
			)}
		</SafeAreaView>
	);
};

export default StoreGallery;

const styles = StyleSheet.create({});
