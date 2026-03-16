import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, TouchableOpacity, View } from "react-native";
import Typography from "@/components/formatting/Typography";

interface AdditionalItemsProps {
	heading: string;
	data: any;
	onEdit?: (item?: any) => void;
	onDelete?: () => void;
}

const AdditionalItems: React.FC<AdditionalItemsProps> = ({ heading, data, onEdit, onDelete }) => {
	const [expandedId, setExpandedId] = useState<number | null>(null);

	const toggleExpand = (id: number) => {
		setExpandedId((prev) => (prev === id ? null : id));
	};

	return (
		<View className="px-4 pt-5 pb-7 rounded-xl bg-black-800 mb-4">
			<View className="flex-row justify-between items-center mb-2 pl-0.5">
				<Typography size={16} weight="400" color={Colors.white.dark}>
					{heading}
				</Typography>
				<View className="flex-row items-center">
					<TouchableOpacity onPress={onDelete}>
						<Image source={Icons.trash} resizeMode="contain" style={{ width: 20, height: 20, tintColor: "#F97066" }} />
					</TouchableOpacity>
				</View>
			</View>

			{data?.map((val: any, index: number) => {
				const isExpanded = expandedId === val.id;
				const isLast = index === data?.length - 1;
				// Use unique key combining id and index to prevent duplicates
				const uniqueKey = val?.id ? `group-${val.id}-${index}` : `group-index-${index}`;

				// Combine products and services arrays
				const products = val?.products || [];
				const services = val?.services || [];
				const allItems = [...products, ...services];
				const itemCount = allItems.length;

				return (
					<View key={uniqueKey} className={`mt-5 ${!isLast ? "border-b-[0.5px] border-b-gray-900 pb-5" : ""}`}>
						<View className="flex-row justify-between items-center">
							<TouchableOpacity activeOpacity={0.6} onPress={() => toggleExpand(val.id)} className="flex-1 flex-row justify-between items-center">
								<Typography size={16} weight="400" color={Colors.white.light}>
									{" "}
									{val?.name} ({itemCount}){" "}
								</Typography>
								<Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color={Colors.gray.medium2} />
							</TouchableOpacity>
							{onEdit && (
								<TouchableOpacity onPress={() => onEdit(val)} className="ml-4">
									<Image source={Icons.editIcon} resizeMode="contain" style={{ width: 20, height: 20 }} />
								</TouchableOpacity>
							)}
						</View>

						{isExpanded && allItems.length > 0 && (
							<View className="px-1 mt-4">
								{allItems.map((item: any, itemIndex: number) => {
									// Use unique key combining parent id, item id, and index
									const itemUniqueKey = item?.id ? `item-${val.id}-${item.id}-${itemIndex}` : `item-${val.id}-index-${itemIndex}`;
									// Get the item name - could be product_name, service_name, or name
									const itemName = item?.product_name || item?.service_name || item?.name || "Unnamed item";
									return (
										<View key={itemUniqueKey} className="mb-3">
											<Typography size={16} weight="400" color={Colors.white.light}>
												{itemName}
											</Typography>
										</View>
									);
								})}
							</View>
						)}
						{isExpanded && allItems.length === 0 && (
							<View className="px-1 mt-4">
								<Typography size={14} weight="400" color={Colors.gray.medium} style={{ fontStyle: "italic" }}>
									No products or services in this group
								</Typography>
							</View>
						)}
					</View>
				);
			})}
		</View>
	);
};

export default AdditionalItems;
