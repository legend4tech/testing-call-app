// import { useMemo } from "react";
// import { ListItem } from "./types";

// interface UseHomeDataProps {
// 	keywords: any[];
// 	topVendors?: {
// 		data?: {
// 			items?: any[];
// 		};
// 	} | null;
// 	newStores?: {
// 		data?: {
// 			items?: any[];
// 		};
// 	} | null;
// 	vendorUnder10k?: {
// 		data?: {
// 			items?: any[];
// 		};
// 	} | null;
// 	vendorNear?: {
// 		data?: {
// 			items?: any[];
// 		};
// 	} | null;
// 	likedProducts?: {
// 		products?: any[];
// 	};
// 	isGettingTopVendors: boolean;
// 	isGettingNewStores: boolean;
// 	isGettingVendorUnder10k: boolean;
// 	isGettingVendorNear: boolean;
// 	navigate: (params: any) => void;
// }

// export const useHomeData = ({
// 	keywords,
// 	topVendors,
// 	newStores,
// 	vendorUnder10k,
// 	vendorNear,
// 	likedProducts,
// 	isGettingTopVendors,
// 	isGettingNewStores,
// 	isGettingVendorUnder10k,
// 	isGettingVendorNear,
// 	navigate,
// }: UseHomeDataProps) => {
// 	const flatListData: ListItem[] = useMemo(() => {
// 		const items: ListItem[] = [
// 			{ type: "header", id: "header" },
// 			{ type: "search", id: "search" },
// 			{
// 				type: "categories",
// 				id: "categories",
// 				data: keywords.slice(0, 5),
// 				seeMoreAction: () => navigate("/(call)/PopularKeywords"),
// 			},
// 			{ type: "location", id: "location" },
// 			{ type: "tabs", id: "tabs" },
// 		];

// 		// Top Vendors
// 		if (topVendors?.data?.items?.length && topVendors?.data?.items?.length > 0) {
// 			items.push({
// 				type: "sectionHeader",
// 				id: "top-vendors-header",
// 				title: "Top Vendors",
// 				seeMoreAction: () => navigate("/(call)/TopVendors"),
// 			});

// 			const vendorItems = isGettingTopVendors ? [{ loading: true, id: "loading-top-vendors" }] : topVendors?.data.items.slice(0, 3);

// 			vendorItems.forEach((vendor: any, index: number) => {
// 				items.push({
// 					type: "vendor",
// 					id: `top-vendor-${index}-${vendor?.id || `no-id-${index}`}`,
// 					data: vendor,
// 					isLast: index === vendorItems.length - 1,
// 				});
// 			});
// 		}

// 		// New Stores
// 		if (newStores?.data?.items?.length && newStores?.data?.items?.length > 1) {
// 			items.push({
// 				type: "sectionHeader",
// 				id: "new-stores-header",
// 				title: "New stores",
// 			});

// 			const storeItems = isGettingNewStores ? [{ loading: true, id: "loading-new-stores" }] : newStores?.data.items.slice(0, 3);

// 			storeItems.forEach((vendor: any, index: number) => {
// 				items.push({
// 					type: "vendor",
// 					id: `new-store-${index}-${vendor?.id || `no-id-${index}`}`,
// 					data: vendor,
// 					isLast: index === storeItems.length - 1,
// 				});
// 			});
// 		}

// 		// Liked Products
// 		items.push({
// 			type: "products",
// 			id: "products-liked",
// 			title: "Liked products",
// 			data: likedProducts?.products,
// 		});

// 		// Under 10k stores
// 		if (vendorUnder10k?.data?.items?.length && vendorUnder10k?.data?.items?.length > 0) {
// 			items.push({
// 				type: "sectionHeader",
// 				id: "under-10k-header",
// 				title: "Under 10k stores",
// 			});

// 			const under10kItems = isGettingVendorUnder10k
// 				? [{ loading: true, id: "loading-under-10k" }]
// 				: vendorUnder10k?.data.items.slice(0, 3);

// 			under10kItems.forEach((vendor: any, index: number) => {
// 				items.push({
// 					type: "vendor",
// 					id: `under-10k-${index}-${vendor?.id || `no-id-${index}`}`,
// 					data: vendor,
// 					isLast: index === under10kItems.length - 1,
// 				});
// 			});
// 		}

// 		// Best sellers near you
// 		if (vendorNear?.data?.items?.length && vendorNear?.data?.items?.length > 0) {
// 			items.push({
// 				type: "sectionHeader",
// 				id: "best-sellers-header",
// 				title: "Best sellers near you",
// 			});

// 			const nearItems = isGettingVendorNear ? [{ loading: true, id: "loading-near-vendors" }] : vendorNear?.data.items.slice(0, 3);

// 			nearItems.forEach((vendor: any, index: number) => {
// 				items.push({
// 					type: "vendor",
// 					id: `near-vendor-${index}-${vendor?.id || `no-id-${index}`}`,
// 					data: vendor,
// 					isLast: index === nearItems.length - 1,
// 				});
// 			});
// 		}

// 		// Categories Grid
// 		items.push({
// 			type: "categoriesGrid",
// 			id: "categoriesGrid",
// 		});

// 		// Quick Links
// 		items.push({
// 			type: "quicklinks",
// 			id: "quicklinks",
// 		});

// 		return items;
// 	}, [
// 		keywords,
// 		topVendors?.data?.items?.length,
// 		newStores?.data?.items?.length,
// 		vendorUnder10k?.data?.items?.length,
// 		vendorNear?.data?.items?.length,
// 		likedProducts?.products,
// 		isGettingTopVendors,
// 		isGettingNewStores,
// 		isGettingVendorUnder10k,
// 		isGettingVendorNear,
// 		navigate,
// 	]);

// 	return flatListData;
// };


import { useMemo } from "react";
import { ListItem } from "./types";

/**
 * Explicit loading marker to avoid shape ambiguity
 */
const LOADING_VENDOR = { __type: "loading" } as const;

interface UseHomeDataProps {
  keywords: any[];
  isGettingKeywords?: boolean;

  topVendors?: {
    data?: {
      items?: any[];
    };
  } | null;

  newStores?: {
    data?: {
      items?: any[];
    };
  } | null;

  vendorUnder10k?: {
    data?: {
      items?: any[];
    };
  } | null;

  vendorNear?: {
    data?: {
      items?: any[];
    };
  } | null;

  likedProducts?: {
    products?: any[];
  };
  isGettingLikedProducts?: boolean;

  isGettingTopVendors: boolean;
  isGettingNewStores: boolean;
  isGettingVendorUnder10k: boolean;
  isGettingVendorNear: boolean;

  // New Product Sections
  trendingProducts?: {
    data?: {
      items?: any[];
      products?: any[];
    };
  } | null;
  fastSellingProducts?: {
    data?: {
      items?: any[];
      products?: any[];
    };
  } | null;
  flashSalesProducts?: {
    data?: {
      items?: any[];
      products?: any[];
    };
  } | null;
  buyAgainProducts?: {
    data?: {
      items?: any[];
      products?: any[];
    };
  } | null;
  isGettingTrendingProducts?: boolean;
  isGettingFastSellingProducts?: boolean;
  isGettingFlashSalesProducts?: boolean;
  isGettingBuyAgainProducts?: boolean;

  // New Vendor Sections
  spotlightVendors?: {
    data?: {
      items?: any[];
    };
  } | null;
  curatedVendors?: {
    data?: {
      items?: any[];
    };
  } | null;
  similarVendors?: {
    data?: {
      items?: any[];
    };
  } | null;
  specialOffersVendors?: {
    data?: {
      items?: any[];
    };
  } | null;
  youMayLikeVendors?: {
    data?: {
      items?: any[];
    };
  } | null;
  isGettingSpotlightVendors?: boolean;
  isGettingCuratedVendors?: boolean;
  isGettingSimilarVendors?: boolean;
  isGettingSpecialOffersVendors?: boolean;
  isGettingYouMayLikeVendors?: boolean;
}

/**
 * Static sections that never change
 * (defined outside the hook to preserve referential stability)
 */
const STATIC_SECTIONS: ListItem[] = [
  { type: "header", id: "header" },
  { type: "search", id: "search" },
  { type: "location", id: "location" },
  { type: "tabs", id: "tabs" },
  { type: "categoriesGrid", id: "categoriesGrid" },
  { type: "quicklinks", id: "quicklinks" },
];

export const useHomeData = ({
  keywords,
  isGettingKeywords = false,
  topVendors,
  newStores,
  vendorUnder10k,
  vendorNear,
  likedProducts,
  isGettingLikedProducts = false,
  isGettingTopVendors,
  isGettingNewStores,
  isGettingVendorUnder10k,
  isGettingVendorNear,
  // New Product Sections
  trendingProducts,
  fastSellingProducts,
  flashSalesProducts,
  buyAgainProducts,
  isGettingTrendingProducts = false,
  isGettingFastSellingProducts = false,
  isGettingFlashSalesProducts = false,
  isGettingBuyAgainProducts = false,
  // New Vendor Sections
  spotlightVendors,
  curatedVendors,
  similarVendors,
  specialOffersVendors,
  youMayLikeVendors,
  isGettingSpotlightVendors = false,
  isGettingCuratedVendors = false,
  isGettingSimilarVendors = false,
  isGettingSpecialOffersVendors = false,
  isGettingYouMayLikeVendors = false,
}: UseHomeDataProps): ListItem[] => {
  return useMemo(() => {
    const items: ListItem[] = [];

    /* ------------------ Header & Search ------------------ */
    items.push(STATIC_SECTIONS[0], STATIC_SECTIONS[1]);

    /* ------------------ Categories ------------------ */
    if (keywords?.length > 0 || isGettingKeywords) {
      items.push({
        type: "categories",
        id: "categories",
        data: keywords?.length > 0 ? keywords.slice(0, 5) : [],
        seeMoreAction: "POPULAR_KEYWORDS",
        isLoading: isGettingKeywords,
      });
    }

    items.push(STATIC_SECTIONS[2], STATIC_SECTIONS[3]);

    /* ------------------ Top Vendors ------------------ */
    const topVendorItems = topVendors?.data?.items ?? [];

    if (topVendorItems.length > 0 || isGettingTopVendors) {
      items.push({
        type: "sectionHeader",
        id: "top-vendors-header",
        title: "Top Vendors",
        seeMoreAction: "TOP_VENDORS",
      });

      const vendors = isGettingTopVendors
        ? [LOADING_VENDOR]
        : topVendorItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `top-vendor-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ New Stores ------------------ */
    const newStoreItems = newStores?.data?.items ?? [];

    if (newStoreItems.length > 1 || isGettingNewStores) {
      items.push({
        type: "sectionHeader",
        id: "new-stores-header",
        title: "New stores",
      });

      const stores = isGettingNewStores
        ? [LOADING_VENDOR]
        : newStoreItems.slice(0, 3);

      stores.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `new-store-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === stores.length - 1,
        });
      });
    }

    /* ------------------ Liked Products ------------------ */
    items.push({
      type: "products",
      id: "products-liked",
      title: "Liked products",
      data: likedProducts?.products ?? [],
      isLoading: isGettingLikedProducts,
    });

    /* ------------------ Under 10k Stores ------------------ */
    const under10kItems = vendorUnder10k?.data?.items ?? [];

    if (under10kItems.length > 0 || isGettingVendorUnder10k) {
      items.push({
        type: "sectionHeader",
        id: "under-10k-header",
        title: "Under 10k stores",
      });

      const vendors = isGettingVendorUnder10k
        ? [LOADING_VENDOR]
        : under10kItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `under-10k-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ Best Sellers Near You ------------------ */
    const nearVendorItems = vendorNear?.data?.items ?? [];

    if (nearVendorItems.length > 0 || isGettingVendorNear) {
      items.push({
        type: "sectionHeader",
        id: "best-sellers-header",
        title: "Best sellers near you",
      });

      const vendors = isGettingVendorNear
        ? [LOADING_VENDOR]
        : nearVendorItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `near-vendor-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ New Arrivals (using newStores data) ------------------ */
    // Note: "New arrivals" section uses the same data as "New stores" but shown separately
    // If you want different data, create a separate hook
    const newArrivalsItems = newStores?.data?.items ?? [];
    if (newArrivalsItems.length > 1 || isGettingNewStores) {
      items.push({
        type: "sectionHeader",
        id: "new-arrivals-header",
        title: "New arrivals",
      });

      const arrivals = isGettingNewStores
        ? [LOADING_VENDOR]
        : newArrivalsItems.slice(3, 6); // Get next 3 items after "New stores"

      arrivals.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `new-arrival-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === arrivals.length - 1,
        });
      });
    }

    /* ------------------ Trending Now Products ------------------ */
    const trendingProductsList = trendingProducts?.data?.items ?? trendingProducts?.data?.products ?? [];
    if (trendingProductsList.length > 0 || isGettingTrendingProducts) {
      items.push({
        type: "products",
        id: "products-trending",
        title: "Trending now",
        data: trendingProductsList,
        isLoading: isGettingTrendingProducts,
      });
    }

    /* ------------------ Today's Spotlight Vendors ------------------ */
    const spotlightItems = spotlightVendors?.data?.items ?? [];
    if (spotlightItems.length > 0 || isGettingSpotlightVendors) {
      items.push({
        type: "sectionHeader",
        id: "spotlight-header",
        title: "Today's spotlight",
      });

      const vendors = isGettingSpotlightVendors
        ? [LOADING_VENDOR]
        : spotlightItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `spotlight-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ Fast Selling Products ------------------ */
    const fastSellingList = fastSellingProducts?.data?.items ?? fastSellingProducts?.data?.products ?? [];
    if (fastSellingList.length > 0 || isGettingFastSellingProducts) {
      items.push({
        type: "products",
        id: "products-fast-selling",
        title: "Fast selling",
        data: fastSellingList,
        isLoading: isGettingFastSellingProducts,
      });
    }

    /* ------------------ Curated for You Vendors ------------------ */
    const curatedItems = curatedVendors?.data?.items ?? [];
    if (curatedItems.length > 0 || isGettingCuratedVendors) {
      items.push({
        type: "sectionHeader",
        id: "curated-header",
        title: "Curated for you",
      });

      const vendors = isGettingCuratedVendors
        ? [LOADING_VENDOR]
        : curatedItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `curated-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ Similar to [Store] Vendors ------------------ */
    const similarItems = similarVendors?.data?.items ?? [];
    if (similarItems.length > 0 || isGettingSimilarVendors) {
      items.push({
        type: "sectionHeader",
        id: "similar-header",
        title: "Similar to Oma's kitchen",
      });

      const vendors = isGettingSimilarVendors
        ? [LOADING_VENDOR]
        : similarItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `similar-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ Flash Sales Products ------------------ */
    const flashSalesList = flashSalesProducts?.data?.items ?? flashSalesProducts?.data?.products ?? [];
    if (flashSalesList.length > 0 || isGettingFlashSalesProducts) {
      items.push({
        type: "products",
        id: "products-flash-sales",
        title: "Flash sales",
        data: flashSalesList,
        isLoading: isGettingFlashSalesProducts,
      });
    }

    /* ------------------ Special Offers Vendors ------------------ */
    const specialOffersItems = specialOffersVendors?.data?.items ?? [];
    if (specialOffersItems.length > 0 || isGettingSpecialOffersVendors) {
      items.push({
        type: "sectionHeader",
        id: "special-offers-header",
        title: "Special offers",
      });

      const vendors = isGettingSpecialOffersVendors
        ? [LOADING_VENDOR]
        : specialOffersItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `special-offers-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ You May Like These Vendors ------------------ */
    const youMayLikeItems = youMayLikeVendors?.data?.items ?? [];
    if (youMayLikeItems.length > 0 || isGettingYouMayLikeVendors) {
      items.push({
        type: "sectionHeader",
        id: "you-may-like-header",
        title: "You may like these",
      });

      const vendors = isGettingYouMayLikeVendors
        ? [LOADING_VENDOR]
        : youMayLikeItems.slice(0, 3);

      vendors.forEach((vendor, index) => {
        items.push({
          type: "vendor",
          id: `you-may-like-${index}-${(vendor as any)?.id ?? "loading"}`,
          data: vendor,
          isLast: index === vendors.length - 1,
        });
      });
    }

    /* ------------------ Buy Again Products ------------------ */
    const buyAgainList = buyAgainProducts?.data?.items ?? buyAgainProducts?.data?.products ?? [];
    if (buyAgainList.length > 0 || isGettingBuyAgainProducts) {
      items.push({
        type: "products",
        id: "products-buy-again",
        title: "Buy again",
        data: buyAgainList,
        isLoading: isGettingBuyAgainProducts,
      });
    }

    /* ------------------ Footer Sections ------------------ */
    items.push(STATIC_SECTIONS[4], STATIC_SECTIONS[5]);

    return items;
  }, [
    keywords,
    isGettingKeywords,
    topVendors?.data?.items,
    newStores?.data?.items,
    vendorUnder10k?.data?.items,
    vendorNear?.data?.items,
    likedProducts?.products,
    isGettingLikedProducts,
    isGettingTopVendors,
    isGettingNewStores,
    isGettingVendorUnder10k,
    isGettingVendorNear,
    trendingProducts?.data?.items,
    trendingProducts?.data?.products,
    fastSellingProducts?.data?.items,
    fastSellingProducts?.data?.products,
    flashSalesProducts?.data?.items,
    flashSalesProducts?.data?.products,
    buyAgainProducts?.data?.items,
    buyAgainProducts?.data?.products,
    isGettingTrendingProducts,
    isGettingFastSellingProducts,
    isGettingFlashSalesProducts,
    isGettingBuyAgainProducts,
    spotlightVendors?.data?.items,
    curatedVendors?.data?.items,
    similarVendors?.data?.items,
    specialOffersVendors?.data?.items,
    youMayLikeVendors?.data?.items,
    isGettingSpotlightVendors,
    isGettingCuratedVendors,
    isGettingSimilarVendors,
    isGettingSpecialOffersVendors,
    isGettingYouMayLikeVendors,
  ]);
};

