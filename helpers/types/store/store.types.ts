export type StorePermission = "manage_store_profile" | "manage_store_products" | "manage_store_orders";

// Store types
export type StoreType = "product" | "service";
export type StoreDataType = {
	name: string;
	description: string;
	store_type: string;
	address: string;
	contact_email: string;
	latitude: string;
	longitude: string;
	location: string[];
};

// Main store interface
export interface StoreData {
	id: string;
	name: string;
	description: string;
	category_ids?: number[];
	category_names: string[];
	logo_image_id: string | null;
	logo_image_url: string | null;
	banner_image_id: string | null;
	banner_image_url: string | null;
	contact_email: string;
	store_type: StoreType | "Product";
	location: string | string[];
	address: string;
	status: "active" | "inactive";
	created_at: string;
	latitude: number;
	longitude: number;
	is_hidden?: boolean;
}
export interface ProductPrice {
	amount: number;
	country_id: string;
}
export interface productType {
	id: string;
	store_id: string;
	category_id: string;
	image: string;
	name: string;
	description: string;
	price: ProductPrice;
	status: "available" | "out_of_stock" | "draft";
	active: boolean;
	rating: number;
	c_at: string;
	u_at: string;
}

interface ContributorInfo {
	id: string;
	profile_image: string;
	name: string;
	username: string;
}

export interface Contributor {
	id: string;
	store_id: string;
	contributor_info: ContributorInfo;
	permissions: string[];
	c_at: string;
	u_at: string;
}
export interface TeamPermissions {
	store_profile: boolean;
	products: boolean;
	orders: boolean;
	calls: boolean;
	requests: boolean;
	team: boolean;
	admin: boolean;
	chat: boolean;
}

export interface TeamMember {
	id: string;
	store_id: string;
	user_id: string;
	permissions: TeamPermissions;
	joined_at: string;
	updated_at: string;
	user_name: string;
	user_email: string | null;
	user_phone: string | null;
	location: string | null;
	is_owner: boolean;
	user_image: string | null;
	// Legacy fields for backward compatibility
	email?: string | null;
	phone_number?: string;
	user?: {
		first_name: string;
		last_name: string;
		profile_image_url: string;
		status?: string;
	};
}

export interface AddTeamMemberPayload {
	store_id: string;
	user_id: string;
	location?: string;
	permissions: TeamPermissions;
}

export interface UpdateTeamMemberPermissionsPayload {
	user_id: string;
	store_id: string;
	location?: string;
	permissions: TeamPermissions;
}

export interface DeleteTeamMemberPayload {
	store_id: string;
	user_id: string;
}

// Legacy interface for backward compatibility
export interface InvitationPayload {
	store_id: string;
	user_id: string;
	email: string;
	phone_number: string;
	permissions: TeamPermissions;
	expires_in_hours: number;
}

export interface ImageAsset {
	assetId: string;
	uri?: string;
	url?: string;
	width?: number;
	height?: number;
	[key: string]: any;
}
