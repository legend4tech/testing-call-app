// import React from "react";
// import { StyleSheet, FlatList } from "react-native";
// import ProductCard from "./ProductCard"; // Adjust import based on your project structure
// import images  from "@/constants/images";
// import { router } from "expo-router";
// import { productType } from "@/helpers/types/store/store.types";

// export default function ProductList({allProducts}: {allProducts: productType[]}) {


// 	const handleSuspended = () => {
// 		console.log("Product is suspended");
// 	};

// 	return (
// 		<FlatList
// 			data={allProducts}
// 			renderItem={({ item }) => <ProductCard product={item} onSuspended={handleSuspended} />}
// 			keyExtractor={(item) => item.id}
// 			contentContainerStyle={styles.container}
// 			numColumns={2}
// 			scrollEnabled={false}
// 		/>
// 	);
// }

// const styles = StyleSheet.create({
// 	container: {
// 		paddingVertical: 20,
// 	},
// });
