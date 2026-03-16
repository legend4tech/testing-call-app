import Feather from "@expo/vector-icons/Feather";

import { router } from "expo-router";

import React, { useEffect, useMemo, useState } from "react";

import { FlatList, TouchableOpacity, View } from "react-native";

import Typography from "@/components/formatting/Typography";

import AppButton from "../buttons/AppButton";

import { Colors } from "@/constants/Colors";

import KeywordEmptyState from "../icons/KeywordEmptyState";

import { ContactCard } from "./homeModules/ContactCard";

import { KeywordSkeletonLoader } from "./skeletonLoaders/KeywordSkeletonLoader";

interface KeywordsProps {
  taxonomy: any[];

  dataSource?: string;

  loading?: boolean;

  showIcons?: boolean;

  onSelectItem?: (value: any) => void;

  handleKeywordCallBtnClick?: (keywordId: any) => void;

  customRightItem?: React.ReactNode;

  searchQuery?: string;
}

export const Keywords: React.FC<KeywordsProps> = ({
  taxonomy,
  dataSource,
  loading,
  showIcons,
  onSelectItem,
  customRightItem,
  handleKeywordCallBtnClick,
  searchQuery,
}) => {
  // Helper function to get unique identifier for categories

  const getCategoryId = (item: any, index: number) => {
    return item?.id || item?.category_id || `category-${index}`;
  };

  // Filter and sort taxonomy based on search query
  const sortedTaxonomy = useMemo(() => {
    if (!taxonomy || taxonomy.length === 0) return taxonomy;

    const query = (searchQuery || "").toLowerCase().trim();

    // Helper function to filter items within a category
    const filterItems = (items: any[], isKeyword: boolean) => {
      if (!query || !items) return items;
      return items.filter((item) => {
        const name = isKeyword
          ? (item?.name || "").toLowerCase()
          : (item?.store_name || item?.name || "").toLowerCase();
        return name.includes(query);
      });
    };

    // For kudibook, filter and sort
    if (dataSource === "kudibook") {
      let filtered = taxonomy
        .map((item) => ({
          ...item,
          stores: filterItems(item?.stores || [], false),
        }))
        .filter((item) => {
          // Keep category if it matches the query or has matching stores
          const categoryName = (item?.category_name || "").toLowerCase();
          const hasMatchingStores = item.stores && item.stores.length > 0;
          return query ? (categoryName.includes(query) || hasMatchingStores) : true;
        });

      const categoriesWithStores = filtered.filter((item) => {
        const stores = item?.stores || [];
        return stores.length > 0;
      });

      const categoriesWithoutStores = filtered.filter((item) => {
        const stores = item?.stores || [];
        return stores.length === 0;
      });

      const sortAlphabetically = (a: any, b: any) => {
        const nameA = (a?.category_name || "").toLowerCase();
        const nameB = (b?.category_name || "").toLowerCase();
        return nameA.localeCompare(nameB);
      };

      const sortedWithStores = categoriesWithStores.sort(sortAlphabetically);
      const sortedWithoutStores = categoriesWithoutStores.sort(sortAlphabetically);

      return [...sortedWithStores, ...sortedWithoutStores];
    }

    // For keywords, filter and sort by vendor count then alphabetically
    if (dataSource === "keyword") {
      let filtered = taxonomy
        .map((item) => ({
          ...item,
          keywords: filterItems(item?.keywords || [], true)
            // Sort keywords within each category: by vendor count (desc), then alphabetically
            .sort((a: any, b: any) => {
              const storesA = a?.total_stores || 0;
              const storesB = b?.total_stores || 0;
              // First sort by store count (descending)
              if (storesB !== storesA) {
                return storesB - storesA;
              }
              // Then sort alphabetically
              const nameA = (a?.name || "").toLowerCase();
              const nameB = (b?.name || "").toLowerCase();
              return nameA.localeCompare(nameB);
            }),
        }))
        .filter((item) => {
          // Keep category if it matches the query or has matching keywords
          const categoryName = (item?.category || "").toLowerCase();
          const hasMatchingKeywords = item.keywords && item.keywords.length > 0;
          return query ? (categoryName.includes(query) || hasMatchingKeywords) : true;
        });

      // Sort categories: those with populated keywords first, then alphabetically
      return filtered.sort((a, b) => {
        // Count keywords with stores in each category
        const aHasStores = (a?.keywords || []).some((k: any) => (k?.total_stores || 0) > 0);
        const bHasStores = (b?.keywords || []).some((k: any) => (k?.total_stores || 0) > 0);
        
        // Categories with populated keywords come first
        if (aHasStores && !bHasStores) return -1;
        if (!aHasStores && bHasStores) return 1;
        
        // Then sort alphabetically
        const nameA = (a?.category || "").toLowerCase();
        const nameB = (b?.category || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });
    }

    // For other data sources, return as is
    return taxonomy;
  }, [taxonomy, dataSource, searchQuery]);

  // Initialize with empty array

  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  // Track which categories have their items fully expanded (showing all items)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Expand all sections when taxonomy data changes

  useEffect(() => {
    if (sortedTaxonomy && sortedTaxonomy.length > 0) {
      const allIds = sortedTaxonomy.map((item, index) =>
        getCategoryId(item, index)
      );

      setExpandedSections(allIds);
    }
  }, [sortedTaxonomy]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) =>
      prev.includes(id)
        ? prev.filter((sectionId) => sectionId !== id)
        : [...prev, id]
    );
  };

  const toggleItemsExpansion = (categoryId: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);

      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }

      return newSet;
    });
  };

  const handleSelectItem = (value: any) => {
    if (onSelectItem) {
      onSelectItem(value);
    } else {
      if (dataSource === "keyword") {
        router.push({
          pathname: "/(call)/KeywordDetails",

          params: {
            id: value.id,

            keywordData: JSON.stringify(value),
          },
        });
      } else {
        router.push({
          pathname: "/(call)/UsersProfile",
          params: {
            id: value.id,
            vendor: JSON.stringify(value),
          },
        });
      }
    }
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: (typeof taxonomy)[0];
    index: number;
  }) => {
    const categoryId = getCategoryId(item, index);

    const isExpanded = expandedSections.includes(categoryId);

    const visibleValues =
      dataSource === "keyword" ? item?.keywords : item?.stores;
    const isItemsExpanded = expandedItems.has(categoryId);

    // Show only 3 items initially, or all if expanded

    const itemsToShow = isItemsExpanded
      ? visibleValues
      : visibleValues && Array.isArray(visibleValues)
        ? visibleValues.slice(0, 3)
        : [];

    const hasMoreItems =
      visibleValues && Array.isArray(visibleValues) && visibleValues.length > 3;

    return (
      <View className="mb-6">
        <TouchableOpacity
          onPress={() => toggleSection(categoryId)}
          className="flex-row justify-between items-center mb-5"
        >
          {dataSource === "keyword" ? (
            <Typography
              style={{ textTransform: "capitalize" }}
              color="#8F8F8F"
              size={18}
              weight="400"
            >
              {item?.category || item?.category_name || ""}
            </Typography>
          ) : (
            <View className="flex-row items-center">
              <Typography color="#8F8F8F" size={18} weight="400">
                {item?.category_name || ""} -{" "}
                {String(item?.stores?.length || 0)} online
              </Typography>

              <View className="bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full ml-2" />
            </View>
          )}

          {dataSource === "kudibook" && (
            <Feather
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color="#B5B5B5"
            />
          )}
        </TouchableOpacity>

        {isExpanded && (
          <>
            {itemsToShow && Array.isArray(itemsToShow) && itemsToShow.length > 0
              ? itemsToShow.map((val: any, valIndex: number) => {
                  const isLast = valIndex === itemsToShow.length - 1;

                  // Generate unique key for each item

                  const itemKey = val?.id || `${categoryId}-item-${valIndex}`;

                  return (
                    <ContactCard
                      customRightItem={customRightItem}
                      onChatPress={() => {
                        const navParams = {
                          chatId: val?.id,
                          chatType: dataSource === "keyword" ? "keyword" : "user",
                          keywordId: dataSource === "keyword" ? val?.id : undefined,
                          storeCategoryId: dataSource === "keyword" ? val?.store_category_id : undefined,
                          storeId: dataSource === "keyword" ? undefined : val?.id,
                          recipientName: val?.store_name || val?.name,
                          data: JSON.stringify({
                            ...val,
                            isKeyword: dataSource === "keyword",
                            store_category_id: val?.store_category_id,
                          }),
                        };
                        router.push({
                          pathname: "/(chats)/ChatBoard",
                          params: navParams,
                        });
                      }}
                      // onCallBtnPress={()=>handleKeywordCallBtnClick?.(val.id || itemKey)}
                      onCallBtnPress={() =>
                        router.push({
                          pathname: "/(buy)/BeforeYouCall",
                          params: {
                            callee_id: val.id as string, // Vendor/store ID from route params
                            call_type: "audio", // Default to audio call
                            source: "store", // Explicitly indicate this is a store call
                            id_type: "store_id", // Store ID is a UUID string
                            callee_name: val?.store_name || val?.name || undefined,
                          },
                        })
                      }
                      marginB={10}
                      weight="400"
                      fontSize={18}
                      showIcons={showIcons}
                      opacity={0.7}
                      dividerLineHeight={20}
                      onPress={() => handleSelectItem(val)}
                      key={itemKey}
                      data={val}
                      lastChild={isLast}
                      showVendorCount={dataSource === "keyword"}
                    />
                  );
                })
              : null}

            {hasMoreItems && (
              <TouchableOpacity
                onPress={() => toggleItemsExpansion(categoryId)}
                className="mb-6 pl-2 mt-3"
                activeOpacity={0.6}
              >
                <Typography
                  style={{ color: Colors.gray.medium2 }}
                  size={14}
                  weight="600"
                >
                  {isItemsExpanded ? "See less" : "See more"}
                </Typography>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={sortedTaxonomy}
        keyExtractor={(item, index) => getCategoryId(item, index)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 400, marginTop: 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <KeywordSkeletonLoader dataSource={dataSource} />
          ) : dataSource === "keyword" ? (
            <View className="items-center justify-center mt-16">
              <KeywordEmptyState />

              <View className="items-center py-6">
                <Typography size={16}>
                  No keywords found! Suggest a keyword, if
                </Typography>

                <Typography size={16}>
                  {" "}
                  approved, you will see them here.
                </Typography>
              </View>

              <AppButton title="Suggest keyword" style={{ width: 160 }} />
            </View>
          ) : (
            <View />
          )
        }
      />
    </View>
  );
};
