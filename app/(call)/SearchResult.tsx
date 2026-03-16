// // import BackButton from '@/components/buttons/BackButton';
// // import Typography from '@/components/formatting/Typography';
// // import { ContactCard } from '@/components/ui/homeModules/ContactCard';
// // import { KitchenCard } from '@/components/ui/homeModules/KitchenCard';
// // import MainSearchBar from '@/components/ui/MainSearchBar';
// // import SelectedContactComponent from '@/components/ui/SelectedContactComponent';
// // import Wrapper from '@/components/ui/Wrapper';
// // import { vendors } from '@/data/dummyData';
// // import Ionicons from '@expo/vector-icons/Ionicons';
// // import Octicons from '@expo/vector-icons/Octicons';
// // import { router, useLocalSearchParams } from 'expo-router';
// // import React, { useMemo, useState } from 'react';
// // import { FlatList, View } from 'react-native';
// // import { Colors } from 'react-native/Libraries/NewAppScreen';

// // const contacts = [
// //     { id: 1, name: 'Oma`s Egusi' },
// //     { id: 2, name: 'Egusi Point' },
// //     { id: 3, name: 'Food Court' },
// //     { id: 4, name: 'Food Court' },
// //     { id: 5, name: 'NK Foods' },
// //     { id: 6, name: 'Egusi Bro David' },
// // ]

// // const keywords = [
// //     { id: 1, name: 'Oma`s Egusi' },
// //     { id: 2, name: 'Egusi Point' },
// //     { id: 3, name: 'Food Court' },
// //     { id: 4, name: 'Food Court' },
// //     { id: 5, name: 'NK Foods' },
// //     { id: 6, name: 'Bro David' },
// // ]

// // const SearchResult = () => {
// //     const [selectedContacts, setSelectedContacts] = useState<any[]>([])
// //     const [isSelecting, setIsSelecting] = useState(false)
// //     const { search } = useLocalSearchParams<{ search?: string }>();
// //     const [searchValue, setSearchValue] = useState(search??'')
// //     console.log("search", search)
// //     const goBack = () => router.back()

// //     const toggleContactSelection = (contact: any) => {
// //         const exists = selectedContacts.some(c => c.id === contact.id)
// //         if (exists) {
// //             setSelectedContacts(prev => prev.filter(c => c.id !== contact.id))
// //         } else {
// //             setSelectedContacts(prev => [...prev, contact])
// //         }
// //     }

// //     const handleLongPress = (contact: any) => {
// //         setIsSelecting(true)
// //         toggleContactSelection(contact)
// //     }

// //     const handlePress = (contact: any) => {
// //         if (selectedContacts.length > 0) {
// //             toggleContactSelection(contact)
// //         } else {
// //             console.log('Contact pressed:', contact.name)
// //         }
// //     }

// //     const handleSearch = (text: string) => {
// //         setSearchValue(text)
// //     }

// //     const removeContact = (contactId: number) => {
// //         setSelectedContacts(prev => prev.filter(contact => contact.id !== contactId));
// //     };

// //     const filteredData = useMemo(() => {
// //         if (!searchValue.trim()) return []

// //         const searchTerm = searchValue.toLowerCase()

// //         const matchedVendors = vendors.filter(vendor =>
// //             vendor.name.toLowerCase().includes(searchTerm)
// //         )
// //         const matchedContacts = contacts.filter(contact =>
// //             contact.name.toLowerCase().includes(searchTerm)
// //         )
// //         const matchedKeyword = keywords.filter(contact =>
// //             contact.name.toLowerCase().includes(searchTerm)
// //         )

// //         const groupedData = []
// //         if (matchedVendors.length) groupedData.push({ title: 'Stores', data: matchedVendors })
// //         if (matchedKeyword.length) groupedData.push({ title: 'Keywords', data: matchedKeyword })
// //         if (matchedContacts.length) groupedData.push({ title: 'Contacts', data: matchedContacts })

// //         return groupedData
// //     }, [searchValue])

// //     const renderItem = ({ item, sectionTitle, onPress, onLongPress, index, totalCount }: { item: any; sectionTitle: string, onPress?: () => void, onLongPress?: () => void, index: number, totalCount: number; }) => {
// //         const isLastChild = index === totalCount - 1;
// //         if (sectionTitle === 'Stores') return <KitchenCard lastChild={isLastChild} opacity={0.7} data={item} />
// //         if (sectionTitle === 'Keywords') return <ContactCard opacity={0.7} data={item} lastChild={isLastChild} />
// //         return <ContactCard data={item} opacity={0.7} onPress={onPress} onLongPress={onLongPress} isSelected={selectedContacts.some(c => c.id === item.id)} lastChild={isLastChild} />
// //     }

// //     return (
// //         <Wrapper>
// //             <View className="h-full w-full py-[10px] flex-1 bg-primary">
// //                 <View className="flex-row w-full items-center justify-between">
// //                     <BackButton handlePress={goBack} otherStyles="width: 10%" />
// //                     <View className="w-[87%]">
// //                         <MainSearchBar
// //                             prefixElement={searchValue.length > 0  && (<Ionicons name="close-circle" size={28} color="#D92D20" style={{ marginRight: 4 }} onPress={() => {
// //                                 setSearchValue(''); router.setParams({ search: undefined });
// //                             }} />)}
// //                             placeholder={'Search by name or category'}
// //                             searchable={true}
// //                             placeholderTextColor={"#8F8F8F"}
// //                             value={searchValue}
// //                             sufixElement={<Octicons name="search" size={24} color="#8F8F8F" style={{ marginRight: 4 }} />}
// //                             onSearch={handleSearch} />
// //                     </View>
// //                 </View>
// //                 {searchValue.length < 0 && <Typography size={16} weight='400' style={{ color: Colors.white.dark, marginTop: 10 }}>We will help you find all the things you need</Typography>}

// //                 {isSelecting && selectedContacts.length > 0 && (
// //                     <SelectedContactComponent removeContact={removeContact} selectedContacts={selectedContacts} />
// //                 )}

// //                 {filteredData.length > 0 ? (
// //                     <FlatList
// //                         data={filteredData}
// //                         keyExtractor={(item, index) => index.toString()}
// //                         renderItem={({ item }) => (
// //                             <View className="mb-2 mt-3">
// //                                 <View className='flex-row justify-between items-center mb-4'>
// //                                     <Typography size={20} weight="600" style={{ color: Colors.white.main, }}>
// //                                         {item.title}{' '}({item.data.length})
// //                                     </Typography>
// //                                     <Typography size={16} weight='600' style={{ color: Colors.white.dark }}>See more</Typography>
// //                                 </View>
// //                                 {item.data.map((dataItem: any, index: number) => (
// //                                     <React.Fragment key={dataItem.id}>
// //                                         {renderItem({ item: dataItem, sectionTitle: item.title, onPress: () => handlePress(dataItem), onLongPress: () => handleLongPress(dataItem), index, totalCount: item.data.length, })}
// //                                     </React.Fragment>
// //                                 ))}
// //                             </View>
// //                         )}
// //                     />
// //                 ) : (
// //                     searchValue.length > 0 && (
// //                         <View className="mt-10 items-center">
// //                             <Typography size={16} style={{ color: '#999' }}>No results found.</Typography>
// //                         </View>
// //                     )
// //                 )}
// //             </View>

// //         </Wrapper>
// //     )
// // }

// // export default SearchResult

// import BackButton from '@/components/buttons/BackButton';
// import Typography from '@/components/formatting/Typography';
// import ChatBlue from '@/components/icons/ChatBlue';
// import { CloseIcon } from '@/components/icons/CloseIcon';
// import PhoneBlue from '@/components/icons/PhoneBlue';
// import { ContactCard } from '@/components/ui/homeModules/ContactCard';
// import { KitchenCard } from '@/components/ui/homeModules/KitchenCard';
// import MainSearchBar from '@/components/ui/MainSearchBar';
// import SelectedContactComponent from '@/components/ui/SelectedContactComponent';
// import Wrapper from '@/components/ui/Wrapper';
// import { vendors } from '@/data/dummyData';
// import useTypesenseSearch from '@/hooks/useTypesenseSearch';
// // import FastImage from '@d11/react-native-fast-image';
// import Ionicons from '@expo/vector-icons/Ionicons';
// import Octicons from '@expo/vector-icons/Octicons';
// import { router, useLocalSearchParams } from 'expo-router';
// import React, { useMemo, useState } from 'react';
// import { Image, SectionList, TouchableOpacity, View } from 'react-native';
// import { Colors } from 'react-native/Libraries/NewAppScreen';

// // ---------------------- TYPES ----------------------
// type StoreItem = {
//     type: 'store';
//     id: string;
//     normalID: number;
//     name: string;
//     distance: number;
//     price: string;
//     rating: number;
//     image:string;
//     remark: { id: number; label: string; iconId: number }[];
// };

// type ContactItem = {
//     type: 'contact';
//     id: number;
//     name: string;
// };

// type KeywordItem = {
//     type: 'keyword';
//     id: number;
//     name: string;
// };

// type SearchItem = StoreItem | ContactItem | KeywordItem;

// type Section = {
//     title: string;
//     data: SearchItem[];
// };

// // ---------------------- MOCK DATA ----------------------
// const contacts: ContactItem[] = [
//     { id: 1, name: 'Oma`s Egusi', type: 'contact' },
//     { id: 2, name: 'Egusi Point', type: 'contact' },
//     { id: 3, name: 'Food Court', type: 'contact' },
//     { id: 4, name: 'Food Court', type: 'contact' },
//     { id: 5, name: 'NK Foods', type: 'contact' },
//     { id: 6, name: 'Egusi Bro David', type: 'contact' },
// ];

// const keywords: KeywordItem[] = [
//     { id: 1, name: 'Oma`s Egusi', type: 'keyword' },
//     { id: 2, name: 'Egusi Point', type: 'keyword' },
//     { id: 3, name: 'Food Court', type: 'keyword' },
//     { id: 4, name: 'Food Court', type: 'keyword' },
//     { id: 5, name: 'NK Foods', type: 'keyword' },
//     { id: 6, name: 'Bro David', type: 'keyword' },
// ];
// type vendorType = {
//     distance: number, id: string, name: string, normalID: number, price: string
// }
// // ---------------------- COMPONENT ----------------------
// const SearchResult = () => {
//     const [selectedContacts, setSelectedContacts] = useState<ContactItem[]>([]);
//     const [isSelecting, setIsSelecting] = useState(false);
//     const [selectedVendor, setSelectedVendor] = useState<vendorType[]>([]);
//     const { search } = useLocalSearchParams<{ search?: string }>();
//     const [searchValue, setSearchValue] = useState(search ?? '');

//     const goBack = () => router.back();
//     console.log(selectedVendor)
//     const toggleContactSelection = (contact: ContactItem) => {
//         const exists = selectedContacts.some(c => c.id === contact.id);
//         if (exists) {
//             setSelectedContacts(prev => prev.filter(c => c.id !== contact.id));
//         } else {
//             setSelectedContacts(prev => [...prev, contact]);
//         }
//     };

//       const {
//         data: typesenseResults,
//         isPending: isTypesenseLoading,
//         error: typesenseError
//     } = useTypesenseSearch({
//         query: searchValue as string,
//         perPage: 50,
//         enabled: !!searchValue && searchValue.length > 2
//     });
//     console.log("type resilt",typesenseResults)

// const SelectedItem=function({item}:any){
// return(
// <View className='flex-row items-center mb-3 justify-between'>
//     <View>
// <TouchableOpacity className='relative'>
//     <Image source={{uri:item.image}} style={{width:56,height:56,borderRadius:28}}/>
//     <View className='absolute bottom-[4px] right-[1px]'>

// <CloseIcon  width={28} height={28} />
//     </View>
// </TouchableOpacity>
// <Typography numberOfLines={1} size={12} weight='500'>
//   {item.name.length > 9 ? item.name.slice(0, 9) + "..." : item.name}
// </Typography>

//     </View>

//    <View className="flex-row gap-x-5">
//   <View className="p-4 border w-[56px] h-[56px] border-gray-400 rounded-full">
//     <ChatBlue width={28} height={28} />
//   </View>
//   <View className="p-4 border w-[56px] h-[56px] border-gray-400 rounded-full">
//     <PhoneBlue width={28} height={28} />
//   </View>
// </View>

// </View>
// )
// }
//  const handleLongPress = (contact: ContactItem) => {
//         setIsSelecting(true);
//         toggleContactSelection(contact);
//     };

//     const handlePress = (contact: ContactItem) => {
//         if (selectedContacts.length > 0) {
//             toggleContactSelection(contact);
//         } else {
//             console.log('Contact pressed:', contact.name);
//         }
//     };
//     const handleSelectVendor = (item: vendorType) => {
//         setSelectedVendor((prev) => {
//             const exists = prev.find((v) => v.id === item.id);
//             if (exists) {
//                 // remove vendor if already selected
//                 return prev.filter((v) => v.id !== item.id);
//             } else {
//                 // add vendor
//                 return [...prev, item];
//             }
//         });
//     };

//     const handleSearch = (text: string) => {
//         setSearchValue(text);
//     };

//     const removeContact = (contactId: number) => {
//         setSelectedContacts(prev =>
//             prev.filter(contact => contact.id !== contactId)
//         );
//     };

//     // ---------------------- FILTERED DATA ----------------------
//     const filteredData: Section[] = useMemo(() => {
//         if (!searchValue.trim()) return [];

//         const searchTerm = searchValue.toLowerCase();

//         const matchedVendors: StoreItem[] = vendors
//             .filter(vendor => vendor.name.toLowerCase().includes(searchTerm))
//             .map(vendor => ({ ...vendor, type: 'store' as const }));

//         const matchedContacts: ContactItem[] = contacts.filter(contact =>
//             contact.name.toLowerCase().includes(searchTerm)
//         );

//         const matchedKeyword: KeywordItem[] = keywords.filter(keyword =>
//             keyword.name.toLowerCase().includes(searchTerm)
//         );

//         const groupedData: Section[] = [];
//         if (matchedVendors.length)
//             groupedData.push({ title: 'Stores', data: matchedVendors });
//         if (matchedKeyword.length)
//             groupedData.push({ title: 'Keywords', data: matchedKeyword });
//         if (matchedContacts.length)
//             groupedData.push({ title: 'Contacts', data: matchedContacts });

//         return groupedData;
//     }, [searchValue]);

//     // ---------------------- RENDER ITEM ---------------------
//     const renderItem = ({
//         item,
//         sectionTitle,
//         onPress,
//         onLongPress,
//         index,
//         totalCount,
//     }: {
//         item: SearchItem;
//         sectionTitle: string;
//         onPress?: () => void;
//         onLongPress?: () => void;
//         index: number;
//         totalCount: number;
//     }) => {
//         const isLastChild = index === totalCount - 1;

//         if (item.type === 'store') {
//             return (
//                 <KitchenCard lastChild={isLastChild} opacity={0.7} data={item} onPress={() => handleSelectVendor(item)} />
//             );
//         }

//         if (item.type === 'keyword') {
//             return (
//                 <ContactCard opacity={0.7} data={item} lastChild={isLastChild} />
//             );
//         }

//         return (
//             <ContactCard
//                 data={item}
//                 opacity={0.7}
//                 onPress={onPress}
//                 onLongPress={onLongPress}
//                 isSelected={selectedContacts.some(c => c.id === item.id)}
//                 lastChild={isLastChild}
//             />
//         );
//     };

//     // ---------------------- RENDER ----------------------
//     return (
//         <Wrapper>
//             <View className="h-full w-full py-[10px] flex-1 bg-primary">
//                 <View className="flex-row w-full items-center justify-between">
//                     <BackButton handlePress={goBack} otherStyles="width: 10%" />
//                     <View className="w-[87%]">

//                         <MainSearchBar
//                             prefixElement={
//                                 searchValue.length > 0 && (
//                                     <Ionicons
//                                         name="close-circle"
//                                         size={28}
//                                         color="#D92D20"
//                                         style={{ marginRight: 4 }}
//                                         onPress={() => {
//                                             setSearchValue('');
//                                             router.setParams({ search: undefined });
//                                         }}
//                                     />
//                                 )
//                             }
//                             placeholder={'Search by name or category'}
//                             searchable={true}
//                             placeholderTextColor={'#8F8F8F'}
//                             value={searchValue}
//                             sufixElement={
//                                 <Octicons
//                                     name="search"
//                                     size={24}
//                                     color="#8F8F8F"
//                                     style={{ marginRight: 4 }}
//                                 />
//                             }
//                             onSearch={handleSearch}
//                         />
//                     </View>
//                 </View>
//                 <View className='mt-3'>

//                 {selectedVendor.map((item) =><SelectedItem item={item}/> )}
//                 </View>
//                 {searchValue.length === 0 && (
//                     <Typography
//                         size={16}
//                         weight="400"
//                         style={{ color: Colors.white.dark, marginTop: 17, textAlign: "center" }}
//                     >
//                         We will help you find all the things you need
//                     </Typography>
//                 )}

//                 {isSelecting && selectedContacts.length > 0 && (
//                     <SelectedContactComponent
//                         removeContact={removeContact}
//                         selectedContacts={selectedContacts}
//                     />
//                 )}

//                 {filteredData.length > 0 ? (
//                     <SectionList
//                         stickySectionHeadersEnabled={false}
//                         sections={filteredData}
//                         keyExtractor={(item, index) =>
//                             `${item.type}-${item.id}-${index}`
//                         }
//                         renderSectionHeader={({ section }) => (
//                             <View className="flex-row justify-between items-center mb-4 mt-3">
//                                 <Typography
//                                     size={18}
//                                     weight="400"
//                                     style={{ color: Colors.white }}
//                                 >
//                                     {section.title} ({section.data.length})
//                                 </Typography>
//                                 <Typography
//                                     size={16}
//                                     weight="600"
//                                     color="#6A6A6A"
//                                 >
//                                     See more
//                                 </Typography>
//                             </View>
//                         )}
//                         renderItem={({ item, section, index }) =>
//                             renderItem({
//                                 item,
//                                 sectionTitle: section.title,
//                                 onPress: () =>
//                                     item.type === 'contact' && handlePress(item),
//                                 onLongPress: () =>
//                                     item.type === 'contact' && handleLongPress(item),
//                                 index,
//                                 totalCount: section.data.length,
//                             })
//                         }
//                     />
//                 ) : (
//                     searchValue.length > 0 && (
//                         <View className="mt-10 items-center">
//                             <Typography size={16} style={{ color: '#999' }}>
//                                 No results found.
//                             </Typography>
//                         </View>
//                     )
//                 )}
//             </View>
//         </Wrapper>
//     );
// };

// export default SearchResult;
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import ChatBlue from "@/components/icons/ChatBlue";
import { CloseCircleIcon } from "@/components/icons/CloseCircleIcon";
import PhoneBlue from "@/components/icons/PhoneBlue";
import { ContactCard } from "@/components/ui/homeModules/ContactCard";
import { KitchenCard } from "@/components/ui/homeModules/KitchenCard";
import MainSearchBar from "@/components/ui/MainSearchBar";
import SelectedContactComponent from "@/components/ui/SelectedContactComponent";
import Wrapper from "@/components/ui/Wrapper";
import useTypesenseSearch from "@/hooks/useTypesenseSearch";
import { MaterialIcons } from "@expo/vector-icons";
import Ionicons from "@expo/vector-icons/Ionicons";
import Octicons from "@expo/vector-icons/Octicons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, SectionList, TouchableOpacity, View } from "react-native";
import { Colors } from "@/constants/Colors";

// ---------------------- TYPES ----------------------
type StoreItem = {
	type: "store";
	id: string;
	normalID: number;
	name: string;
	distance?: number;
	price: number; // Changed to number to match Typesense data
	rating?: number;
	image: string;
	store_address: string;
	store_name: string;
	remark?: { id: number; label: string; iconId: number }[];
};

type ContactItem = {
	type: "contact";
	id: number;
	name: string;
};

type KeywordItem = {
	type: "keyword";
	id: number;
	name: string;
};

type Section = {
	title: string;
	data: (StoreItem | ContactItem | KeywordItem)[];
};

// ---------------------- MOCK DATA ----------------------
const contacts: ContactItem[] = [
	{ id: 1, name: "Oma`s Egusi", type: "contact" },
	{ id: 2, name: "Egusi Point", type: "contact" },
	{ id: 3, name: "Food Court", type: "contact" },
	{ id: 4, name: "Food Court", type: "contact" },
	{ id: 5, name: "NK Foods", type: "contact" },
	{ id: 6, name: "Egusi Bro David", type: "contact" },
];

const keywords: KeywordItem[] = [
	{ id: 1, name: "Oma`s Egusi", type: "keyword" },
	{ id: 2, name: "Egusi Point", type: "keyword" },
	{ id: 3, name: "Food Court", type: "keyword" },
	{ id: 4, name: "Food Court", type: "keyword" },
	{ id: 5, name: "NK Foods", type: "keyword" },
	{ id: 6, name: "Bro David", type: "keyword" },
];

// ---------------------- COMPONENT ----------------------
const SearchResult = () => {
	const [selectedContacts, setSelectedContacts] = useState<ContactItem[]>([]);
	const [isSelecting, setIsSelecting] = useState(false);
	const [selectedVendor, setSelectedVendor] = useState<StoreItem[]>([]);
	const { search } = useLocalSearchParams<{ search?: string }>();
	const [searchValue, setSearchValue] = useState(search ?? "");

	// Save search to history when component mounts with search param
	React.useEffect(() => {
		if (search && search.trim()) {
			const { saveSearchToHistory } = require("@/helpers/utils/storage");
			saveSearchToHistory(search.trim());
		}
	}, [search]);

	const {
		data: typesenseResults,
		isPending: isTypesenseLoading,
		error: typesenseError,
	} = useTypesenseSearch({
		query: searchValue as string,
		perPage: 50,
		// latitude:latitude,
		// longitude:longitude,
		enabled: !!searchValue && searchValue.length > 2,
	});

	const goBack = () => router.back();

	const toggleContactSelection = (contact: ContactItem) => {
		const exists = selectedContacts.some((c) => c.id === contact.id);
		if (exists) {
			setSelectedContacts((prev) => prev.filter((c) => c.id !== contact.id));
		} else {
			setSelectedContacts((prev) => [...prev, contact]);
		}
	};

	const handleLongPress = (contact: ContactItem) => {
		setIsSelecting(true);
		toggleContactSelection(contact);
	};

	const handlePress = (contact: ContactItem) => {
		if (selectedContacts.length > 0) {
			toggleContactSelection(contact);
		} else {
			console.log("Contact pressed:", contact.name);
		}
	};

	const handleSelectVendor = (item: StoreItem) => {
		setSelectedVendor((prev) => {
			const exists = prev.find((v) => v.id === item.id);
			if (exists) {
				return prev.filter((v) => v.id !== item.id);
			} else {
				return [...prev, item];
			}
		});
	};

	const navToVendor = useCallback((item: StoreItem) => {
		// Transform StoreItem to match UsersProfile expected format
		// Spread item first, then override with transformed properties
		const vendorData = {
			...item,
			// Override with transformed properties for UsersProfile
			name: item.store_name || item.name,
			image_url: item.image, // Map 'image' to 'image_url' for UsersProfile
			rating: item.rating || 0,
			distance: item.distance || 0,
		};

		router.push({
			pathname: "/(call)/UsersProfile",
			params: {
				id: item.id,
				vendor: JSON.stringify(vendorData),
			},
		});
	}, []);

	const handleSearch = (text: string) => {
		setSearchValue(text);
	};

	const removeContact = (contactId: number) => {
		setSelectedContacts((prev) => prev.filter((contact) => contact.id !== contactId));
	};

	const removeVendor = (vendorId: string) => {
		setSelectedVendor((prev) => prev.filter((vendor) => vendor.id !== vendorId));
	};

	// ---------------------- FILTERED DATA ----------------------
	const filteredData: Section[] = useMemo(() => {
		if (!searchValue.trim()) return [];

		const searchTerm = searchValue.toLowerCase();

		// Map Typesense results to StoreItem format
		const matchedVendors: StoreItem[] =
			typesenseResults?.map((result: any, index: number) => ({
				type: "store" as const,
				id: result.id,
				normalID: parseInt(result?.id, 10),
				name: result.product_name,
				price: result.price,
				image: result.image_urls?.[0] || "https://via.placeholder.com/150", // Fallback image
				store_address: result.store_address,
				store_name: result.store_name,
				rating: 0, // Add default or derive from data if available
				distance: 0, // Add default or calculate if location data is available
			})) || [];

		const matchedContacts: ContactItem[] = contacts.filter((contact) => contact.name.toLowerCase().includes(searchTerm));

		const matchedKeyword: KeywordItem[] = keywords.filter((keyword) => keyword.name.toLowerCase().includes(searchTerm));

		const groupedData: Section[] = [];
		if (matchedVendors.length) groupedData.push({ title: "Stores", data: matchedVendors });
		if (matchedKeyword.length) groupedData.push({ title: "Keywords", data: matchedKeyword });
		if (matchedContacts.length) groupedData.push({ title: "Contacts", data: matchedContacts });

		return groupedData;
	}, [searchValue, typesenseResults]);

	// ---------------------- RENDER SELECTED ITEM ----------------------
	const SelectedItem = ({ item }: { item: StoreItem }) => (
		<View className="items-center" style={{ marginRight: 6, width: 80 }}>
			<TouchableOpacity className="relative">
				<Image source={{ uri: item.image }} style={{ width: 56, height: 56, borderRadius: 28 }} />
				<View className="absolute bottom-1 -right-1">
					<CloseCircleIcon width={20} height={20} onPress={() => removeVendor(item.id)} />
				</View>
			</TouchableOpacity>

			<Typography numberOfLines={1} size={12} weight="500" style={{ marginTop: 4, textAlign: "center", width: 80 }}>
				{item?.store_name?.length > 10 ? item.store_name.slice(0, 10) + "..." : item.store_name || item.name}
			</Typography>
		</View>
	);

	// ---------------------- RENDER ITEM ----------------------
	const renderItem = ({
		item,

		onPress,
		onLongPress,
		index,
		totalCount,
	}: {
		item: StoreItem | ContactItem | KeywordItem;
		sectionTitle: string;
		onPress?: () => void;
		onLongPress?: () => void;
		index: number;
		totalCount: number;
	}) => {
		const isLastChild = index === totalCount - 1;

		if (item.type === "store") {
			const isSelected = selectedVendor.some((v) => v.id === item.id);
			return (
				<View className="flex-row items-center px-4">
					<Pressable
						onPress={() => handleSelectVendor(item)}
						className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? "bg-[#0B5297]" : "border border-[#292929]"}`}>
						{isSelected && <MaterialIcons name="done" size={16} color="white" />}
					</Pressable>
					<View className="flex-1">
						<KitchenCard
							lastChild={isLastChild}
							opacity={0.7}
							data={item}
							onChatPress={() =>
								router.push({
									pathname: "/(chats)/ChatBoard",
									params: {
										chatId: item?.id,
										chatType: "user",
										storeId: item?.id, // Pass store ID for store chats
										recipientName: item?.store_name || item?.name,
										data: JSON.stringify(item),
									},
								})
							}
							onCallPress={() =>
								router.push({
									pathname: "/(buy)/BeforeYouCall",
									params: {
										callee_id: item?.id,
										call_type: "audio",
										call_ui_type: "store",
										id_type: "store_id",
										callee_name: item?.store_name || item?.name || undefined,
									},
								})
							}
							onPress={() => navToVendor(item)}
						/>
					</View>
				</View>
			);
		}

		if (item.type === "keyword") {
			return <ContactCard opacity={0.7} data={item} lastChild={isLastChild} />;
		}

		return (
			<ContactCard
				data={item}
				opacity={0.7}
				onPress={onPress}
				onLongPress={onLongPress}
				isSelected={selectedContacts.some((c) => c.id === item.id)}
				lastChild={isLastChild}
			/>
		);
	};

	// ---------------------- RENDER ----------------------
	return (
		<Wrapper paddingH={0}>
			<View className="h-full w-full py-[10px] flex-1 bg-primary">
				<View className="flex-row w-full items-center px-4 justify-between">
					<BackButton handlePress={goBack} otherStyles="width: 10%" />
					<View className="w-[87%]">
						<MainSearchBar
							prefixElement={
								searchValue.length > 0 && (
									<TouchableOpacity
										onPress={() => {
											setSearchValue("");
											router.setParams({ search: undefined });
										}}
										style={{ marginRight: 4 }}
										hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
										<Ionicons name="close-circle-sharp" size={28} color="#D92D20" />
									</TouchableOpacity>
								)
							}
							placeholder={"Search by name or category"}
							searchable={true}
							placeholderTextColor={"#8F8F8F"}
							value={searchValue}
							sufixElement={<Octicons name="search" size={24} color="#8F8F8F" style={{ marginRight: 4 }} />}
							onSearch={handleSearch}
						/>
					</View>
				</View>
				{selectedVendor?.length > 0 && (
					<View className="mt-3 mb-3">
						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							contentContainerStyle={{
								paddingHorizontal: 16,
								paddingVertical: 8,
								flexDirection: "row",
								alignItems: "center",
								minWidth: "100%",
							}}>
							<View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
								{selectedVendor?.map((item) => (
									<SelectedItem key={item.id} item={item} />
								))}
							</View>
							<View className="flex-row gap-x-2" style={{ marginLeft: "auto" }}>
								<TouchableOpacity className="p-2 border w-[56px] h-[56px] border-gray-400 rounded-full items-center justify-center">
									<ChatBlue width={28} height={28} />
								</TouchableOpacity>
								<TouchableOpacity className="p-2 border w-[56px] h-[56px] border-gray-400 rounded-full items-center justify-center">
									<PhoneBlue width={28} height={28} />
								</TouchableOpacity>
							</View>
						</ScrollView>
					</View>
				)}
				{searchValue?.length === 0 && (
					<Typography size={16} weight="400" style={{ color: Colors.white.medium, marginTop: 27, textAlign: "center" }}>
						We will help you find all the things you need
					</Typography>
				)}

				{isSelecting && selectedContacts.length > 0 && <SelectedContactComponent removeContact={removeContact} selectedContacts={selectedContacts} />}

				{isTypesenseLoading ? (
					<View className="mt-10 items-center">
						<ActivityIndicator size="large" color="gray" />
					</View>
				) : typesenseError ? (
					<View className="mt-10 items-center">
						<Typography size={16} style={{ color: "#999" }}>
							Error loading results: {typesenseError.message}
						</Typography>
					</View>
				) : filteredData.length > 0 ? (
					<SectionList
						stickySectionHeadersEnabled={false}
						sections={filteredData}
						showsVerticalScrollIndicator={false}
						keyExtractor={(item, index) => `${item.type}-${item.id}-${index}`}
						renderSectionHeader={({ section }) => (
							<View className="flex-row justify-between items-center mb-4 mt-3">
								<Typography size={18} weight="400" style={{ color: Colors.white.main }}>
									{section.title} ({section.data.length})
								</Typography>
								{/* <Typography
                  size={16}
                  weight="600"
                  color="#6A6A6A"
                >
                  See more
                </Typography> */}
							</View>
						)}
						renderItem={({ item, section, index }) =>
							renderItem({
								item,
								sectionTitle: section.title,
								onPress: () => item.type === "contact" && handlePress(item),
								onLongPress: () => item.type === "contact" && handleLongPress(item),
								index,
								totalCount: section.data.length,
							})
						}
					/>
				) : (
					searchValue.length > 0 && (
						<View className="mt-10 items-center">
							<Typography size={16} style={{ color: "#999" }}>
								No results found.
							</Typography>
						</View>
					)
				)}
			</View>
		</Wrapper>
	);
};

export default SearchResult;
