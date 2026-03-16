import Typography from '@/components/formatting/Typography';
import { ChatWithCheckSvg } from '@/components/icons/ChatWithCheck';
import { GroupedCustomers } from '@/helpers/types/tab.types';
import useGetStoreProducts from '@/hooks/products/useGetStoreProducts';
import { RootState } from '@/redux/store';
import { EvilIcons, Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import AppButton from '../buttons/AppButton';
import { ContactCard } from './homeModules/ContactCard';

// Usage

// Define types for clarity
interface FilterOption {
  id: number;
  label: string;
  defaultVal: string;
}

interface MyCustomersProps {
  customers: GroupedCustomers[];
  showIcons?: boolean;
  onSelectItem?: () => void;
  selectedCategoryName?: string;
}

// Define route types for expo-router
type RoutePath =
  | '/FilterLocation'
  | '/(call)/FilterCustomerByProduct'
  | '/(call)/FilterPopularKeywords';

interface Route {
  pathname: RoutePath;
  params: { filterType: string; currentCategoryId?: string };
}

const MyCustomers: React.FC<MyCustomersProps> = ({ customers, showIcons = true, onSelectItem, selectedCategoryName: propSelectedCategoryName }) => {
  const { storeInfo } = useSelector((state: RootState) => state.user);
  const { storeProducts } = useGetStoreProducts({ storeId: storeInfo?.id });
  const { selectedCategoryName: paramSelectedCategoryName } = useLocalSearchParams<{ selectedCategoryName?: string }>();
  
  // Use prop first, then param, then default to 'All'
  const selectedCategoryName = propSelectedCategoryName || paramSelectedCategoryName;
  
  // State to store selected category name
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Update selected category when params/props change (when returning from FilterPopularKeywords)
  useFocusEffect(
    React.useCallback(() => {
      if (selectedCategoryName) {
        setSelectedCategory(selectedCategoryName);
      } else {
        setSelectedCategory('All');
      }
    }, [selectedCategoryName])
  );
  
  // Extract products and get unique product names count
  const productCount = useMemo(() => {
    const products = storeProducts?.pages?.flatMap((page) => page?.data?.products ?? []) || [];
    const uniqueProductNames = products
      .map((item: any) => item?.product?.product_name)
      .filter((name: string | undefined): name is string => !!name && name.trim() !== '')
      .filter((name: string, index: number, self: string[]) => self.indexOf(name) === index);
    return uniqueProductNames.length;
  }, [storeProducts]);

  // Initialize all sections as expanded by default
  const [expandedSections, setExpandedSections] = useState<number[]>(
    customers.map((_, index) => index)
  );

  // Filter options with dynamic product count and selected category
  const filterOptions: FilterOption[] = useMemo(() => [
    { id: 1, label: 'Category', defaultVal: selectedCategory },
    { id: 2, label: 'Location', defaultVal: 'All' },
    { id: 3, label: 'Product', defaultVal: productCount > 0 ? productCount.toString() : "0" },
  ], [productCount, selectedCategory]);

  const toggleSection = (index: number) => {
    setExpandedSections((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleNav = (filter: FilterOption) => {
    const routes: Record<string, Route> = {
      Location: { pathname: '/FilterLocation', params: { filterType: 'location' } },
      Product: { pathname: '/(call)/FilterCustomerByProduct', params: { filterType: 'product' } },
      Category: { 
        pathname: '/(call)/FilterPopularKeywords', 
        params: { 
          filterType: 'favCategory',
          currentCategoryId: selectedCategory !== 'All' ? selectedCategory : undefined 
        } 
      },
    };
    const route = routes[filter.label] || routes.Category;
    router.push(route);
  };

  const renderItem = ({ item, index }: { item: GroupedCustomers; index: number }) => {
    const isExpanded = expandedSections.includes(index);

    return (
      <View style={styles.section}>
        <TouchableOpacity onPress={() => toggleSection(index)} style={styles.header}>
          <Typography size={18} weight="400" color="#8F8F8F">
            {item?.head || ''}
          </Typography>
          <Feather name={isExpanded ? 'chevron-up' : 'chevron-down'} size={24} color="#8F8F8F" />
        </TouchableOpacity>

        {isExpanded && (
          <>
            {item?.values.map((val, idx) => (
              <ContactCard
                key={val.id} // Ensure val.id is unique
                showIcons={showIcons}
                onCallBtnPress={() => {}} // Replace with actual handler if needed
                marginB={10}
                weight='400'
                fontSize={18}
                opacity={0.7}
                dividerLineHeight={20}
                onPress={onSelectItem}
                data={val as any} // Temporary cast; replace with proper type alignment
                lastChild={idx === item.values.length - 1}
              />
            ))}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {showIcons && (
        <View style={styles.filterContainer}>
          {filterOptions.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              onPress={() => handleNav(filter)}
              style={styles.filterButton}
            >
              <View>
                <Typography size={12} weight="500" style={styles.filterLabel}>
                  {filter.label}
                </Typography>
                <Typography size={14} weight="500" style={styles.filterValue}>
                  {filter.defaultVal}
                </Typography>
              </View>
              <EvilIcons name="chevron-down" size={30} color="#ECECEC" />
            </TouchableOpacity>
          ))}
        </View>
      )}
      <FlatList
        data={customers}
  
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<View className="flex-1 mt-20 justify-center gap-y-6 items-center">
          <ChatWithCheckSvg fillColor="#292929" width={58} height={58} />
          <Typography size={16} weight="500" color="#8F8F8F" align="center">Your customer list is empty. When people buy from you they appear here, you can also manually add your customer’s contact here.</Typography>
          <AppButton title="Add Customer" handlePress={() => router.push('/(call)/AddCustomer')} style={{width: 160,}}/>
        </View>}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 7,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  filterButton: {
    height: 44,
    width: 112,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 16,
    borderRadius: 9999,
    backgroundColor: '#141414',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterLabel: {
    color: '#6A6A6A',
  },
  filterValue: {
    color: '#B5B5B5',
  },
  section: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  listContent: {
    paddingBottom: 300,
    marginTop: 24,
  },
});

export default MyCustomers;