import { Stack } from "expo-router";
import React from "react";

type Props = {};

const ProductLayout = (props: Props) => {
	return (
		<Stack>
			<Stack.Screen name="AddProduct" options={{ headerShown: false }} />
			<Stack.Screen name="AllCategories" options={{ headerShown: false }} />
			<Stack.Screen name="AddServices" options={{ headerShown: false }} />
			<Stack.Screen name="AddPackage" options={{ headerShown: false }} />
			<Stack.Screen name="Categories" options={{ headerShown: false }} />
			<Stack.Screen name="AddCategory" options={{ headerShown: false }} />
			<Stack.Screen name="AddExtra" options={{ headerShown: false }} />
			<Stack.Screen name="AddComplementary" options={{ headerShown: false }} />
			<Stack.Screen name="NewExtraGroup" options={{ headerShown: false }} />
			<Stack.Screen name="Groups" options={{ headerShown: false }} />
			<Stack.Screen name="ImagePreview" options={{ headerShown: false }} />
			<Stack.Screen name="EditPImagePreview" options={{ headerShown: false }} />
			<Stack.Screen name="EditItem" options={{ headerShown: false }} />
			<Stack.Screen name="AboutItem" options={{ headerShown: false }} />
			<Stack.Screen name="Items" options={{ headerShown: false }} />
			<Stack.Screen name="AddItem" options={{ headerShown: false }} />
			<Stack.Screen name="AddProductSuccess" options={{ headerShown: false }} />
			<Stack.Screen name="ProductPreview" options={{ headerShown: false }} />
			<Stack.Screen name="InstantProduct" options={{ headerShown: false }} />
			<Stack.Screen name="ItemSection" options={{ headerShown: false }} />
			<Stack.Screen name="CategoryItems" options={{ headerShown: false }} />
			<Stack.Screen name="CallInstantProduct" options={{ headerShown: false }} />
		</Stack>
	);
};

export default ProductLayout;
