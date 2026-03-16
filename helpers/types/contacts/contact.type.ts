// Contact Matching Types

// Contact Input (from user's phone book)
export interface ContactInput {
  phone_number: string;
  name?: string;
}

// Matched Contact (registered user found)
export interface MatchedContact {
  user_id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  profile_image_url?: string; // Full Cloudflare URL
  is_friend?: boolean | null;
}

// Contact Sync Request
export interface ContactSyncRequest {
  contacts: ContactInput[];
}

// Contact Sync Response
export interface ContactMatchResponse {
  matched_contacts: MatchedContact[];
  total_matched: number;
  total_uploaded: number;
}

// Check Contact Request
export interface CheckContactRequest {
  phone_number: string;
}

// Check Contact Response
export interface CheckContactResponse {
  is_registered: boolean;
  user: MatchedContact | null;
}

// Contact Settings
export interface ContactSettings {
  discoverable_by_phone: boolean;
  contact_sync_enabled: boolean;
  last_contact_sync_at?: string;
}

// Update Contact Settings Request
export interface UpdateContactSettingsRequest {
  discoverable_by_phone?: boolean;
  contact_sync_enabled?: boolean;
}
