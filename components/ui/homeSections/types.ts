export type ItemType =
	| "header"
	| "search"
	| "categories"
	| "location"
	| "tabs"
	| "vendor"
	| "products"
	| "quicklinks"
	| "categoriesGrid"
	| "sectionHeader";

// export interface ListItem {
// 	type: ItemType;
// 	id: string;
// 	title?: string;
// 	data?: any;
// 	seeMoreAction?: () => void;
// 	isLast?: boolean;
// 	sectionTitle?: string;
// }


export type SeeMoreAction =
  | "TOP_VENDORS"
  | "POPULAR_KEYWORDS"
  | "NEW_STORES"
  | "UNDER_10K"
  | "BEST_SELLERS_NEAR_YOU";

export interface ListItem {
  id: string;
  type:
    | "header"
    | "search"
    | "categories"
    | "location"
    | "tabs"
    | "sectionHeader"
    | "vendor"
    | "products"
    | "categoriesGrid"
    | "quicklinks";

  title?: string;
  data?: any;
  isLast?: boolean;
  seeMoreAction?: SeeMoreAction;
  isLoading?: boolean;
}

