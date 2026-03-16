import { CallIcon } from "@/components/icons/CallIcon";

import { ChatSvg } from "@/components/icons/Chat";

import { Colors } from "@/constants/Colors";

import Icons from "@/constants/Icons";

import {
  getInitials,
  groupContactsByAlphabet,
  sortContactsAlphabetically,
} from "@/helpers/utils/getInitials";

import { setState } from "@/redux/reducers/userSlice";

import { RootState } from "@/redux/store";

import * as Contacts from "expo-contacts";

import { router, useFocusEffect } from "expo-router";

import { LinearGradient } from "expo-linear-gradient";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Linking,
  Pressable,
  ScrollView,
  SectionList,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import Feather from "@expo/vector-icons/Feather";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import AppButton from "../buttons/AppButton";

import Typography from "@/components/formatting/Typography";

import ExpandHeader from "./ExpandHeader";

import { useContactMatching } from "@/hooks/contacts/useContactMatching";

import UserContactsLoader from "./skeletonLoaders/UserContactsLoader";

import {
  ContactInput,
  MatchedContact,
} from "@/helpers/types/contacts/contact.type";

import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { getData } from "@/helpers/utils/storage"; // Re-added for MMKV contact storage
import useSendCallRequest from "@/hooks/useSendCallRequest";
import useNavigateToChat from "@/hooks/chat/useNavigateToChat";
import { useQuery } from "@tanstack/react-query";

type ContactItem = Contacts.Contact & {
  id: string;
  // KudiCall user data (from matched contacts)
  user_id?: string;
  profile_image_url?: string;
  banner_image_url?: string;
  image_url?: string;
  isOnKudiCall?: boolean;
};

type Section = {
  title: string;

  data: ContactItem[];

  index: number;
};

const MemoizedExpandHeader = React.memo(ExpandHeader);

// Normalize phone number for matching (remove formatting, keep + and digits)
// const normalizePhoneNumber = (phone: string): string => {
//   if (!phone) {
//     return "";
//   }

//   // Remove all non-digit characters except leading +
//   let cleaned = phone.replace(/[^\d+]/g, "");

//   // Step 1: If it already has +234, check if there's a leading 0 after it
//   if (cleaned.startsWith("+234")) {
//     const afterCountryCode = cleaned.slice(4); // Get part after "+234"
//     // If there's a leading 0 after +234, strip it
//     if (afterCountryCode.startsWith("0")) {
//       const normalized = "+234" + afterCountryCode.slice(1);
//       return normalized;
//     }
//     // Already correct format
//     return cleaned;
//   }

//   // Step 2: If it starts with 234 (without +), strip it and check for leading 0
//   if (cleaned.startsWith("234")) {
//     const afterCountryCode = cleaned.slice(3); // Get part after "234"
//     // If there's a leading 0 after 234, strip it
//     if (afterCountryCode.startsWith("0")) {
//       const normalized = "+234" + afterCountryCode.slice(1);
//       return normalized;
//     }
//     // Just add the +
//     const normalized = "+" + cleaned;
//     return normalized;
//   }

//   // Step 3: If it already has + but not +234, it's an international number - return as-is
//   if (cleaned.startsWith("+")) {
//     return cleaned;
//   }

//   // Step 4: If it starts with 0, strip it and add +234
//   if (cleaned.startsWith("0")) {
//     const normalized = "+234" + cleaned.slice(1);
//     return normalized;
//   }

//   // Step 5: If it's a local number (10+ digits), add +234
//   if (cleaned.length >= 10) {
//     const normalized = "+234" + cleaned;
//     return normalized;
//   }

//   return cleaned;
// };

/**
 * Normalizes a Nigerian phone number to standard international format: +234XXXXXXXXXX
 * - Removes all formatting characters (spaces, dashes, parentheses, dots, etc.)
 * - Handles common Nigerian prefixes: 0, 234, +234
 * - Enforces reasonable length (10 or 11 digits after country code)
 * - Returns empty string for invalid/unrecognized formats
 */
const normalizePhoneNumber = (phone: string | undefined | null): string => {
  if (!phone || typeof phone !== "string") {
    return "";
  }

  // Step 1: Remove everything except digits and the leading +
  let cleaned = phone.replace(/[^\d+]/g, "");

  // Step 2: Early exit for obviously invalid cases
  if (!cleaned) return "";

  // Step 3: Handle different common starting patterns
  let normalized: string;

  if (cleaned.startsWith("+234")) {
    // Already has correct country code
    normalized = cleaned;
  } else if (cleaned.startsWith("234")) {
    // Missing + but has country code
    normalized = "+" + cleaned;
  } else if (cleaned.startsWith("0")) {
    // Local Nigerian number starting with 0
    const nationalNumber = cleaned.slice(1);
    normalized = "+234" + nationalNumber;
  } else if (cleaned.startsWith("+")) {
    // Foreign number - keep as is (might be useful later)
    normalized = cleaned;
  } else {
    // Assume it's a local number without leading 0
    // Very common mistake especially in MTN/Glo/Airtel contacts
    if (cleaned.length >= 9) {
      normalized = "+234" + cleaned;
    } else {
      // Too short to be useful
      return "";
    }
  }

  // Step 4: Final validation - Nigerian mobile numbers should be 10 digits after +234
  const digitsAfterCode = normalized.replace("+234", "");

  // Accept 10 digits (normal) or 11 digits (very rare but sometimes seen)
  if (digitsAfterCode.length < 10 || digitsAfterCode.length > 11) {
    return ""; // Invalid length → skip this number
  }

  // Step 5: Final cleanup - make sure we didn't create nonsense
  if (!normalized.startsWith("+234") && !normalized.startsWith("+")) {
    return "";
  }

  return normalized;
};

// Batch size for contact sync API (max 1000 per request)
const CONTACT_SYNC_BATCH_SIZE = 1000;

/**
 * Sync contacts with backend in batches
 * @param contacts - All contacts to sync
 * @returns Combined matched contacts from all batches
 */
const syncContactsInBatches = async (
  contacts: ContactInput[],
): Promise<MatchedContact[]> => {
  if (!contacts || contacts.length === 0) {
    return [];
  }

  const allMatchedContacts: MatchedContact[] = [];
  const totalBatches = Math.ceil(contacts.length / CONTACT_SYNC_BATCH_SIZE);

  console.log(
    `📦 Syncing ${contacts.length} contacts in ${totalBatches} batch(es)...`,
  );

  for (let i = 0; i < totalBatches; i++) {
    const start = i * CONTACT_SYNC_BATCH_SIZE;
    const end = Math.min(start + CONTACT_SYNC_BATCH_SIZE, contacts.length);
    const batch = contacts.slice(start, end);

    console.log(
      `📤 Batch ${i + 1}/${totalBatches}: Syncing contacts ${start + 1}-${end}`,
    );

    try {
      const response = await apiCall("/contacts/sync", "POST", {
        contacts: batch,
      });

      if (response?.data?.matched_contacts) {
        allMatchedContacts.push(...response.data.matched_contacts);
        console.log(
          `✅ Batch ${i + 1}: Found ${response.data.matched_contacts.length} matches`,
        );
      }
    } catch (error: any) {
      console.error(`❌ Batch ${i + 1} failed:`, error.message);
      // Continue with other batches even if one fails
    }
  }

  console.log(`📊 Total matched contacts: ${allMatchedContacts.length}`);
  return allMatchedContacts;
};

// Custom Contact Card for UserContacts - shows initials for contacts, images only for Kudicall users

const UserContactCard = React.memo(function UserContactCard({
  item,

  nonMember,

  notInfavorite,

  showIcons,

  onSelectItem,

  onChatPress,

  customRightItem,

  isLast,

  showCheckbox,

  isSelected,
}: {
  item: ContactItem;

  nonMember: boolean;

  notInfavorite?: boolean;

  showIcons?: boolean;

  onSelectItem?: (value: any) => void;

  onChatPress?: (contact: ContactItem) => void;

  customRightItem?: React.ReactNode;

  isLast: boolean;

  showCheckbox?: boolean;

  isSelected?: boolean;
}) {
  // Get current user info from Redux
  const userInfo = useSelector((state: RootState) => state.user.userInfo);

  // Setup call request hook for direct user calls
  const { sendCallRequest, isSending: isCallSending } = useSendCallRequest({
    userInfo,
    calleeId: item?.user_id || null,
    callType: "audio", // Default to audio call
    idType: "callee_id", // Direct user-to-user call
  });

  const renderRightContent = () => {
    if (customRightItem) return customRightItem;

    // Show checkbox for group chat creation
    if (showCheckbox) {
      return (
        <View
          className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? "bg-[#0B5297]" : "border border-[#292929]"}`}
        >
          {isSelected && <MaterialIcons name="done" size={16} color="white" />}
        </View>
      );
    }

    if (nonMember) {
      const handleChatPress = () => {
        // Only navigate if contact is on KudiCall and has a user_id
        if (item?.isOnKudiCall && item?.user_id) {
          // Use the reusable onChatPress function if provided
          if (onChatPress) {
            onChatPress(item);
          }
        } else {
          // Show toast if contact is not on KudiCall
          showToast("error", "This contact is not on KudiCall yet");
        }
      };
      const handleCallPress = async () => {
        // Only initiate call if contact is on KudiCall and has a user_id
        if (item?.isOnKudiCall && item?.user_id) {
          // const success = await sendCallRequest();
          // if (success) {
          // 	showToast("success", `Calling ${item.name || 'contact'}...`);
          // } else {
          // 	showToast("error", "Failed to initiate call. Please try again.");
          // }
          return null;
        } else {
          // Show toast if contact is not on KudiCall
          showToast("error", "This contact is not on KudiCall yet");
        }
      };
      return (
        // <TouchableOpacity>

        // 	<Typography color='#0D5FB0' size={18} weight='400'>Invite</Typography>

        // </TouchableOpacity>
        <View className="flex-row justify-between mb-[-3px] items-center gap-x-6">
          <TouchableOpacity onPress={handleChatPress}>
            <ChatSvg
              width={24}
              height={24}
              fillColor={Colors.gray.medium}
              strokeColor={Colors.gray.medium}
            />
          </TouchableOpacity>

          <Pressable onPress={handleCallPress} disabled={isCallSending}>
            <CallIcon />
          </Pressable>
        </View>
      );
    }

    if (notInfavorite) {
      return (
        <TouchableOpacity>
          <Image
            source={Icons.favorite}
            className="h-6 w-6"
            style={{ opacity: 0.5 }}
          />
        </TouchableOpacity>
      );
    }
    if (showIcons === true) {
      // If onSelectItem is provided (for forwarding/sharing), don't show icons
      // The main press will handle selection
      if (onSelectItem) {
        return null; // No icons when selection mode is active
      }

      const handleChatPress = () => {
        // Only navigate if contact is on KudiCall and has a user_id
        if (item?.isOnKudiCall && item?.user_id) {
          // Use the reusable onChatPress function if provided
          if (onChatPress) {
            onChatPress(item);
          } else {
            // Fallback to direct navigation (without conversation check)
            router.push({
              pathname: "/(chats)/ChatBoard",
              params: {
                chatId: item?.user_id,
                chatType: "user",
                recipientId: item.user_id,
                recipientName: item.name || "",
                data: JSON.stringify({
                  id: item.user_id,
                  name: item.name || "",
                  profile_image_url:
                    item.profile_image_url || item.image_url || undefined,
                }),
              },
            });
          }
        } else {
          // Show toast if contact is not on KudiCall
          showToast("error", "This contact is not on KudiCall yet");
        }
      };

      const handleCallPress = async () => {
        // Only initiate call if contact is on KudiCall and has a user_id
        if (item?.isOnKudiCall && item?.user_id) {
          console.log('🔑 item:', JSON.stringify(item, null, 2));
          // Navigate to BeforeYouCall screen first
          router.push({
            pathname: "/(buy)/BeforeYouCall",
            params: {
              callee_id: item.user_id,
              call_type: "audio",
              id_type: "callee_id",
              source: "user",
              callee_name: item?.name || item?.full_name || undefined,
              callee_full_name: item?.full_name || item?.name || undefined,
            },
          });
        } else {
          // Show toast if contact is not on KudiCall
          showToast("error", "This contact is not on KudiCall yet");
        }
      };

      return (
        <View className="flex-row justify-between items-start gap-x-6">
          <TouchableOpacity onPress={handleChatPress}>
            <ChatSvg
              width={24}
              height={24}
              fillColor={Colors.gray.medium}
              strokeColor={Colors.gray.medium}
            />
          </TouchableOpacity>

          <Pressable onPress={handleCallPress} disabled={isCallSending}>
            <CallIcon />
          </Pressable>
        </View>
      );
    }

    return null;
  };

  // Determine if we should show image or initials

  // For non-members (not on Kudicall): always show initials

  // For members (on Kudicall): show image only if they have one, otherwise show initials

  const itemData = item as any; // Type assertion to access image fields that may exist for Kudicall users

  // const shouldShowImage = !nonMember && (itemData?.banner_image_url || itemData?.profile_image_url || itemData?.image_url);

  const contactImage =
    itemData?.banner_image_url ||
    itemData?.profile_image_url ||
    itemData?.image_url;

  const initials = getInitials(item?.name || "");

  return (
    <View style={{ marginBottom: 8 }}>
      <TouchableOpacity
        onPress={() => onSelectItem?.(item)}
        className="flex-row justify-between items-center"
        activeOpacity={0.6}
      >
        <View className="relative mr-3" style={{ marginBottom: 0 }}>
          {contactImage ? (
            <Image
              source={{ uri: contactImage }}
              className="w-[50px] h-[50px] rounded-full"
            />
          ) : (
            <LinearGradient
              colors={["#00B4A0", "#006C60"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 50,

                height: 50,

                borderRadius: 30,

                alignItems: "center",

                justifyContent: "center",
              }}
            >
              <Typography
                size={16}
                weight="600"
                color={Colors.white.mediumLight}
              >
                {initials || "?"}
              </Typography>
            </LinearGradient>
          )}

          {!nonMember && (
            <View className="bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-1" />
          )}
        </View>

        <View className="flex-row flex-1 gap-x-4 items-center justify-between">
          <Typography
            size={18}
            weight="500"
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: Colors.white.light,
              flexShrink: 1,
              textTransform: "capitalize",
            }}
          >
            {item?.name || ""}
          </Typography>

          {renderRightContent()}
        </View>
      </TouchableOpacity>

      {/* Border View - shows for all items except last in section */}
      {!isLast && (
        <View
          style={{
            height: 0.5,
            backgroundColor: "#3A3A3A",
            marginLeft: 62, // Offset to align with text (50px image + 12px margin)
            marginTop: 12,
          }}
        />
      )}
    </View>
  );
});

const UserContacts = ({
  notInfavorite,
  showIcons,
  onSelectItem,
  customRightItem,
  showCheckbox,
  selectedContacts,
  searchQuery = "",
}: {
  notInfavorite?: boolean;
  type?: string;
  showIcons?: boolean;
  onSelectItem?: (value: any) => void;
  customRightItem?: React.ReactNode;
  showCheckbox?: boolean;
  selectedContacts?: string[];
  searchQuery?: string;
}) => {
  const dispatch = useDispatch();

  // Use the reusable hook for chat navigation with proper conversation handling
  const { navigateToChat } = useNavigateToChat();

  const contacts = useSelector((state: RootState) => state.user.usersContact);

  const {
    matchedContacts,
    loading: syncLoading,
    error: syncError,
    lastSyncAt,
    syncContacts: syncContactsWithBackend,
    loadSettings,
  } = useContactMatching();

  // MMKV storage key for contacts
  const CONTACTS_MMKV_KEY = "kudicall_contacts_v1";

  // State to store converted contacts for the query
  const [convertedContacts, setConvertedContacts] = useState<
    ContactInput[] | null
  >(null);

  // MMKV-backed contacts state
  const [mmkvContacts, setMmkvContacts] = useState<Section[]>([]);

  const [onKudiCallExpanded, setOnKudiCallExpanded] = useState<boolean>(true);

  const [nonMemberExpanded, setNonMemberExpanded] = useState<boolean>(true);

  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(),
  );

  const [nonMemberExpandedSections, setNonMemberExpandedSections] = useState<
    Set<string>
  >(new Set());

  // Get non-member contacts from local state (stored separately)
  const [nonMembers, setNonMembers] = useState<Section[]>([]);

  // Loading state for initial contact fetch
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);

  // Track if device contacts have been loaded (separate from sync)
  const [deviceContactsLoaded, setDeviceContactsLoaded] = useState(false);

  // Track manual refresh state
  const [isManuallyRefreshing, setIsManuallyRefreshing] = useState(false);

  // Track permission status and contact count for stable query key
  const [hasPermission, setHasPermission] = React.useState<boolean | null>(
    null,
  );
  const [contactCount, setContactCount] = React.useState<number>(0);
  const [contactHash, setContactHash] = React.useState<string>("");
  const hasCheckedPermission = React.useRef(false);
  const lastProcessedMatchedCount = React.useRef(0);

  useEffect(() => {
    if (!contacts) return;

    setExpandedSections(new Set(contacts.map((section: any) => section.title)));

    setNonMemberExpandedSections(
      new Set(nonMembers.map((section: any) => section.title)),
    );
  }, [contacts, nonMembers]);

  const convertContactsToInput = useCallback(
    (deviceContacts: Contacts.Contact[]): ContactInput[] => {
      const contactInputs: ContactInput[] = [];

      deviceContacts.forEach((contact) => {
        // Check if contact actually has a list of phone numbers
        if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
          // Loop through every number found for this specific contact
          contact.phoneNumbers.forEach((phoneObj) => {
            const rawNumber = phoneObj.number || "";
            const normalized = normalizePhoneNumber(rawNumber);

            // If the number is valid after normalization, push a unique object for it
            if (normalized) {
              contactInputs.push({
                name: contact.name || "Unknown",
                phone_number: normalized, // The backend gets the string it expects
              });
            }
          });
        }
      });

      return contactInputs;
    },
    [],
  );

  // Check permissions on mount (without prompting)
  useEffect(() => {
    const checkPermissions = async () => {
      if (hasCheckedPermission.current) return;
      try {
        const { status } = await Contacts.getPermissionsAsync();
        setHasPermission(status === "granted");
        hasCheckedPermission.current = true;
      } catch (error) {
        console.error("Error checking permissions:", error);
        setHasPermission(false);
      }
    };

    checkPermissions();
  }, []);

  // Load contacts from MMKV on mount
  useEffect(() => {
    const loadMmkvContacts = async () => {
      try {
        const stored = await getData<Section[]>(CONTACTS_MMKV_KEY);
        if (stored && Array.isArray(stored)) {
          console.log(
            "📱 Loaded contacts from MMKV:",
            stored.length,
            "sections",
          );
          setMmkvContacts(stored);
          // TESTING: Comment out Redux to test MMKV-only
          // dispatch(setState({ key: "usersContact", value: stored }));
        } else {
          console.log("📱 No contacts in MMKV storage");
        }
      } catch (error) {
        console.error("Error loading MMKV contacts:", error);
      }
    };

    loadMmkvContacts();
  }, [dispatch]);

  // UseQuery to sync contacts with the endpoint
  // Use contactHash for stable query key - only refetches if contacts change
  const {
    data: contactSyncData,
    isLoading: isSyncingKudiCallContacts,
    isFetching: isFetchingKudiCallContacts,
    isPending: isPendingKudiCallContacts,
  } = useQuery({
    queryKey: ["contactsSync", contactHash], // Use hash instead of full contacts array
    queryFn: async () => {
      console.log("\n🔄 API QUERY FUNCTION CALLED - Syncing contacts...");

      if (!convertedContacts || convertedContacts.length === 0) {
        throw new Error("No contacts to sync");
      }

      // Sync contacts in batches (max 1000 per request)
      const matchedContacts = await syncContactsInBatches(convertedContacts);

      console.log(`✅ Sync complete! Total matched: ${matchedContacts.length}`);

      // Return in expected format for compatibility with existing code
      return {
        data: {
          matched_contacts: matchedContacts,
          total_matched: matchedContacts.length,
          total_uploaded: convertedContacts.length,
        },
      };
    },
    enabled:
      !!convertedContacts && convertedContacts.length > 0 && contactHash !== "", // Only run when contacts are available and hash is set
    staleTime: Infinity, // Never consider stale - only refetch if hash changes
    gcTime: 24 * 60 * 60 * 1000, // Keep in cache for 24 hours
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // Use matched contacts from query if available, then persisted, then hook
  const allMatchedContacts = useMemo(() => {
    console.log("\n🔍 allMatchedContacts useMemo triggered");
    console.log(
      "  contactSyncData?.data?.matched_contacts:",
      contactSyncData?.data?.matched_contacts?.length || 0,
    );
    // Removed persistedSyncData logging

    if (contactSyncData?.data?.matched_contacts) {
      console.log("  ✅ Using contactSyncData");
      return contactSyncData.data.matched_contacts;
    }

    console.log("  ⚠️ No fresh data, returning empty array");
    return [];
  }, [
    contactSyncData?.data?.matched_contacts,
    // Removed persistedSyncData dependency
    matchedContacts,
  ]);

  // Process contacts AFTER API sync completes - move matched contacts to "On KudiCall"
  const processMatchedContacts = useCallback(
    async (
      matchedContactsData: MatchedContact[],
      contactInputs: ContactInput[],
    ) => {
      try {
        console.log(
          "\n🔄 Processing matched contacts from API...",
          matchedContactsData.length,
        );

        // Get fresh device contacts
        const { data } = await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Name,
            Contacts.Fields.Image,
          ],
        });

        if (!data?.length) return;

        // Convert API matched contacts to ContactItem format for "On KudiCall"
        const kudiCallContacts = matchedContactsData.map(
          (mc: MatchedContact) => {
            const displayName =
              mc.name ||
              `${mc.first_name || ""} ${mc.last_name || ""}`.trim() ||
              "Unknown";
            return {
              id: mc.user_id,
              user_id: mc.user_id,
              name: displayName,
              profile_image_url: mc.profile_image_url,
              image_url: mc.profile_image_url,
              banner_image_url: mc.profile_image_url,
              isOnKudiCall: true,
              phoneNumbers: [],
            } as unknown as ContactItem;
          },
        );

        // Map matched contact names to phone numbers for filtering
        const matchedPhoneNumbers = new Set<string>();
        matchedContactsData.forEach((mc: MatchedContact) => {
          const mcName = (
            mc.name || `${mc.first_name || ""} ${mc.last_name || ""}`.trim()
          ).toLowerCase();
          contactInputs?.forEach((input) => {
            const inputName = input?.name?.toLowerCase();
            if (
              inputName?.includes(mcName.split(" ")[0]) ||
              mcName.includes(inputName || "")
            ) {
              matchedPhoneNumbers.add(input.phone_number);
            }
          });
        });

        // Filter out contacts that are matched - they go to "On KudiCall"
        const notOnKudiCallContacts: ContactItem[] = data
          .filter((contact) => {
            const contactPhones = contact.phoneNumbers || [];
            const hasMatchedPhone = contactPhones.some((phoneObj) => {
              const normalized = normalizePhoneNumber(phoneObj.number);
              return matchedPhoneNumbers.has(normalized);
            });
            return !hasMatchedPhone;
          })
          .map((contact) => ({
            ...contact,
            id: contact.id || Math.random().toString(),
            isOnKudiCall: false,
          }));

        // Sort and group both lists
        const sortedOnKudiCall = sortContactsAlphabetically(kudiCallContacts);
        const sortedNotOnKudiCall = sortContactsAlphabetically(
          notOnKudiCallContacts,
        );

        const formattedOnKudiCall = groupContactsByAlphabet(sortedOnKudiCall);
        const formattedNotOnKudiCall =
          groupContactsByAlphabet(sortedNotOnKudiCall);

        const sectionsOnKudiCall = Object.entries(formattedOnKudiCall).map(
          ([title, sectionData], index) => ({
            title,
            data: sectionData,
            index,
          }),
        );

        const sectionsNotOnKudiCall: Section[] = Object.entries(
          formattedNotOnKudiCall,
        ).map(([title, sectionData], index) => ({
          title,
          data: sectionData as ContactItem[],
          index,
        }));

        // Update both lists
        dispatch(setState({ key: "usersContact", value: sectionsOnKudiCall }));
        setNonMembers(sectionsNotOnKudiCall);

        console.log(
          "✅ Contacts synced! On KudiCall:",
          kudiCallContacts.length,
          "Not on KudiCall:",
          notOnKudiCallContacts.length,
        );
      } catch (err: any) {
        console.error("Error processing matched contacts:", err);
      }
    },
    [dispatch],
  );

  // Process API sync response when it arrives
  useEffect(() => {
    const response = contactSyncData;
    if (
      !response?.data?.matched_contacts ||
      !convertedContacts ||
      convertedContacts.length === 0
    ) {
      return;
    }

    // 🚀 Process matched contacts to update the UI when API sync completes
    if (deviceContactsLoaded && response.data.matched_contacts.length > 0) {
      // console.log("🔄 API sync complete! Processing matched contacts...");
      processMatchedContacts(response.data.matched_contacts, convertedContacts);
    }
  }, [
    contactSyncData,
    convertedContacts,
    deviceContactsLoaded,
    processMatchedContacts,
  ]);

  // Load device contacts IMMEDIATELY without waiting for API sync
  // This provides instant feedback to users
  const loadDeviceContactsImmediately = useCallback(
    async (requestPermission: boolean = false) => {
      try {
        setIsLoadingContacts(true);

        // Only request permission if explicitly requested (button click)
        let status: string;
        if (requestPermission) {
          const currentStatus = await Contacts.getPermissionsAsync();
          console.log("📱 Current permission status:", currentStatus.status);
          if (currentStatus.status === "granted") {
            console.log("✅ Permission already granted, skipping request");
            status = "granted";
            setHasPermission(true);
          } else {
            const permissionResult = await Contacts.requestPermissionsAsync();
            status = permissionResult.status;
            setHasPermission(status === "granted");
          }
        } else {
          const permissionResult = await Contacts.getPermissionsAsync();
          status = permissionResult.status;
        }

        if (status === "granted") {
          const { data } = await Contacts.getContactsAsync({
            fields: [
              Contacts.Fields.PhoneNumbers,
              Contacts.Fields.Name,
              Contacts.Fields.Image,
            ],
          });

          if (data?.length > 0) {
            console.log(
              "\n📱 Device contacts loaded IMMEDIATELY:",
              data.length,
            );
            const newCount = data.length;
            const contactInputs = convertContactsToInput(data);
            const newHash = JSON.stringify(
              contactInputs.map((c) => c.phone_number).sort(),
            ).slice(0, 50);

            // Update state for API query trigger
            if (newCount !== contactCount || newHash !== contactHash) {
              setContactCount(newCount);
              setContactHash(newHash);
              setConvertedContacts(contactInputs);
              console.log("📱 Contact count/hash updated:", newCount, newHash);
            }

            // 🚀 IMMEDIATELY show ALL device contacts as "Not on KudiCall"
            // They will be moved to "On KudiCall" once API sync completes
            const allDeviceContacts: ContactItem[] = data.map((contact) => ({
              ...contact,
              id: contact.id || Math.random().toString(),
              isOnKudiCall: false,
            }));

            const sortedContacts =
              sortContactsAlphabetically(allDeviceContacts);
            const groupedContacts = groupContactsByAlphabet(sortedContacts);
            const sections: Section[] = Object.entries(groupedContacts).map(
              ([title, data], index) => ({
                title,
                data: data as ContactItem[],
                index,
              }),
            );

            // Show all contacts immediately in "Not on KudiCall" section
            setNonMembers(sections);
            // Clear "On KudiCall" until sync completes
            dispatch(setState({ key: "usersContact", value: [] }));

            setDeviceContactsLoaded(true);
            console.log("✅ Device contacts displayed immediately!");

            // Load settings
            await loadSettings();
          } else {
            console.log("ℹ️ No contacts found on device");
          }
        } else {
          console.log("ℹ️ Contacts permission not granted");
        }
      } catch (err: any) {
        console.error("Error loading contacts:", err);
        handleError(err);
      } finally {
        setIsLoadingContacts(false);
      }
    },
    [convertContactsToInput, contactCount, contactHash, dispatch, loadSettings],
  );

  // Legacy function for backward compatibility - now just calls loadDeviceContactsImmediately
  const loadAndProcessContacts = useCallback(
    async (requestPermission: boolean = false) => {
      await loadDeviceContactsImmediately(requestPermission);
    },
    [loadDeviceContactsImmediately],
  );

  // Handle "Allow access" button click - request permission and load contacts
  const handleAllowAccess = useCallback(async () => {
    try {
      // First check current status
      const currentStatus = await Contacts.getPermissionsAsync();
      console.log("📱 Current permission status:", currentStatus.status);

      // If already granted, just process contacts (no dialog will show)
      if (currentStatus.status === "granted") {
        setHasPermission(true);
        await loadAndProcessContacts(false);
        return;
      }

      // If denied, show alert to open settings (can't request again)
      if (currentStatus.status === "denied") {
        setHasPermission(false);
        Alert.alert(
          "Permission Required",
          "KudiCall needs access to your contacts. Please enable it in your device settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }

      // If undetermined, request permission (this WILL show the system dialog)
      console.log("📱 Permission undetermined, requesting (will show dialog)");
      await loadAndProcessContacts(true);
    } catch (error: any) {
      handleError(error);
    }
  }, [loadAndProcessContacts]);

  // Animation for refresh button rotation
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  // Animate rotation when syncing
  useEffect(() => {
    const isRefreshing =
      isSyncingKudiCallContacts ||
      isFetchingKudiCallContacts ||
      isPendingKudiCallContacts ||
      isManuallyRefreshing;

    if (isRefreshing) {
      // Stop any existing animation
      if (animationRef.current) {
        animationRef.current.stop();
      }

      // Reset animation value
      rotateAnim.setValue(0);

      // Start continuous rotation
      animationRef.current = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        { iterations: -1 }, // Infinite iterations
      );
      animationRef.current.start(() => {
        console.log("✅ Animation started");
      });
    } else {
      // Stop rotation
      if (animationRef.current) {
        animationRef.current.stop();
        animationRef.current = null;
      }
      rotateAnim.setValue(0);
    }

    // Cleanup on unmount
    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
      }
    };
  }, [
    isSyncingKudiCallContacts,
    isFetchingKudiCallContacts,
    isPendingKudiCallContacts,
    isManuallyRefreshing,
    rotateAnim,
  ]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Handle refresh button click - manually refresh KudiCall contacts
  const handleRefreshKudiCallContacts = useCallback(async () => {
    setIsManuallyRefreshing(true);

    try {
      // Check permission first
      const { status } = await Contacts.getPermissionsAsync();
      if (status !== "granted") {
        showToast("error", "Contacts permission not granted");
        setIsManuallyRefreshing(false);
        return;
      }

      // Get fresh device contacts
      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Name,
          Contacts.Fields.Image,
        ],
      });

      if (data?.length > 0) {
        const contactInputs = convertContactsToInput(data);
        console.log(
          "📱 Contact inputs after refresh:",
          contactInputs.length,
          "contacts",
        );

        // 🔥 SYNC IN BATCHES (max 1000 per request)
        console.log("\n🔄 SYNCING CONTACTS IN BATCHES...");
        const matchedContacts = await syncContactsInBatches(contactInputs);

        console.log("  Matched count:", matchedContacts.length);

        if (matchedContacts && matchedContacts.length > 0) {
          // 🔥 PROCESS MATCHED CONTACTS DIRECTLY

          const kudiCallContacts = matchedContacts.map((mc: any) => ({
            id: mc.user_id,
            user_id: mc.user_id,
            name:
              mc.name ||
              `${mc.first_name || ""} ${mc.last_name || ""}`.trim() ||
              "Unknown",
            profile_image_url: mc.profile_image_url,
            image_url: mc.profile_image_url,
            banner_image_url: mc.profile_image_url,
            isOnKudiCall: true,
            phoneNumbers: [],
          })) as unknown as ContactItem[];

          // Sort and group
          const sorted = sortContactsAlphabetically(kudiCallContacts);
          const grouped = groupContactsByAlphabet(sorted);
          const sections: Section[] = Object.entries(grouped).map(
            ([title, data], index) => ({
              title,
              data: data as ContactItem[],
              index,
            }),
          );

          // TESTING: Comment out Redux to test MMKV-only
          dispatch(setState({ key: "usersContact", value: sections }));

          // // 🔥 SAVE TO MMKV FOR PERSISTENCE
          // try {
          //   await storeData(CONTACTS_MMKV_KEY, sections);
          //   setMmkvContacts(sections);
          //   console.log(
          //     "✅ Contacts saved to MMKV:",
          //     sections.length,
          //     "sections"
          //   );
          // } catch (error) {
          //   console.error("❌ Error saving contacts to MMKV:", error);
          // }

          // 🔥 FILTER "NOT ON KUDICALL" CONTACTS BY PHONE NUMBER (same logic as initial load)
          // Map matched contact names to phone numbers from contactInputs
          const matchedPhoneNumbers = new Set<string>();
          matchedContacts.forEach((mc: any) => {
            const mcName = (
              mc.name || `${mc.first_name || ""} ${mc.last_name || ""}`.trim()
            ).toLowerCase();
            // Find the phone number we sent for this matched contact
            contactInputs?.forEach((input) => {
              const inputName = input?.name?.toLowerCase();
              // Check if names match (partial match since device might have "Bonaventure" and API returns "Bonaventure Okoli")
              if (
                inputName?.includes(mcName.split(" ")[0]) ||
                mcName.includes(inputName || "")
              ) {
                matchedPhoneNumbers.add(input.phone_number);
                console.log(
                  `📱 Excluding phone: ${input.phone_number} (${input.name} -> ${mc.name})`,
                );
              }
            });
          });

          // Filter out contacts with matched phone numbers
          const notOnKudiCallContacts = data
            .filter((contact) => {
              const contactPhones = contact.phoneNumbers || [];
              const hasMatchedPhone = contactPhones.some((phoneObj: any) => {
                const normalized = normalizePhoneNumber(phoneObj.number);
                return matchedPhoneNumbers.has(normalized);
              });
              return !hasMatchedPhone;
            })
            .map((contact) => ({
              ...contact,
              id: contact.id || Math.random().toString(),
              isOnKudiCall: false,
            }));

          const sortedNotOnKudiCall = sortContactsAlphabetically(
            notOnKudiCallContacts,
          );
          const groupedNotOnKudiCall =
            groupContactsByAlphabet(sortedNotOnKudiCall);
          const sectionsNotOnKudiCall = Object.entries(
            groupedNotOnKudiCall,
          ).map(([title, data], index) => ({
            title,
            data: data as ContactItem[],
            index,
          }));

          setNonMembers(sectionsNotOnKudiCall);
          console.log(
            "✅ Not on KudiCall updated:",
            notOnKudiCallContacts.length,
          );
        } else {
          console.log("⚠️ No matched contacts");
          dispatch(setState({ key: "usersContact", value: [] }));

          // All contacts go to "Not on KudiCall"
          const allNotOnKudiCall = data.map((contact) => ({
            ...contact,
            id: contact.id || Math.random().toString(),
            isOnKudiCall: false,
          }));
          const sorted = sortContactsAlphabetically(allNotOnKudiCall);
          const grouped = groupContactsByAlphabet(sorted);
          const sections = Object.entries(grouped).map(
            ([title, data], index) => ({
              title,
              data: data as ContactItem[],
              index,
            }),
          );
          setNonMembers(sections);
        }

        // Stop loading
        setIsManuallyRefreshing(false);
        console.log("✅ Refresh completed");
      } else {
        showToast("error", "No contacts found on device");
        setIsManuallyRefreshing(false);
      }
    } catch (error) {
      console.error("❌ Error refreshing contacts:", error);
      showToast("error", "Failed to refresh contacts");
      setIsManuallyRefreshing(false);
    }
  }, [convertContactsToInput, loadAndProcessContacts, contactHash]);

  // Load contacts on mount only if permission already granted (no prompting)
  useEffect(() => {
    const loadContactsIfNeeded = async () => {
      // Wait for permission check to complete
      if (hasPermission === null) return;

      // If permission is granted but contacts are empty, load them
      if (hasPermission === true && !isLoadingContacts) {
        const hasContacts =
          (contacts && contacts.length > 0) ||
          (nonMembers && nonMembers.length > 0);

        // If no contacts loaded yet, load them
        if (!hasContacts) {
          console.log(
            "📱 Permission granted but no contacts loaded, loading now...",
          );
          await loadAndProcessContacts(false); // Don't request, just check
        }
      }
    };

    loadContactsIfNeeded();
  }, [
    hasPermission,
    contacts,
    nonMembers,
    isLoadingContacts,
    loadAndProcessContacts,
  ]);

  // Track matched contacts count for logging (the actual processing is handled in the contactSyncData effect)
  useEffect(() => {
    const currentCount = allMatchedContacts.length;
    if (
      currentCount > 0 &&
      currentCount !== lastProcessedMatchedCount.current
    ) {
      console.log(
        `📊 Matched contacts count updated: ${lastProcessedMatchedCount.current} → ${currentCount}`,
      );
      lastProcessedMatchedCount.current = currentCount;
    }
  }, [allMatchedContacts.length]);
  // Detect new contacts when screen comes into focus (user returns from AddContact)
  useFocusEffect(
    useCallback(() => {
      const checkForNewContacts = async () => {
        // Wait for permission check
        if (hasPermission === null) return;

        // If permission is granted, always check for contacts (even if count is 0 or contacts are empty)
        if (hasPermission === true) {
          try {
            const { status } = await Contacts.getPermissionsAsync();
            if (status === "granted") {
              const { data } = await Contacts.getContactsAsync({
                fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
              });

              // Check if contacts list is empty or count changed
              const hasContacts =
                (contacts && contacts.length > 0) ||
                (nonMembers && nonMembers.length > 0);

              if (!hasContacts || (data && data.length !== contactCount)) {
                if (data && data.length !== contactCount) {
                  console.log(
                    "🆕 New contact detected! Count changed:",
                    contactCount,
                    "->",
                    data.length,
                  );
                } else {
                  console.log("📱 No contacts loaded yet, loading now...");
                }

                // Contact count changed or no contacts loaded - reload and sync
                const contactInputs = convertContactsToInput(data);
                const newHash = JSON.stringify(
                  contactInputs.map((c) => c.phone_number).sort(),
                ).slice(0, 50);
                setContactCount(data.length);
                setContactHash(newHash); // This will trigger query refetch
                setConvertedContacts(contactInputs);
                // Reload contacts to merge with matched data
                await loadAndProcessContacts(false);
              }
            }
          } catch (error: any) {
            console.error("Error checking for new contacts:", error);
            handleError(error);
          }
        }
      };

      // Check if permission has been checked
      if (hasCheckedPermission.current) {
        checkForNewContacts();
      }
    }, [
      contactCount,
      hasPermission,
      contacts,
      nonMembers,
      convertContactsToInput,
      loadAndProcessContacts,
    ]),
  );

  const toggleSection = useCallback((title: string, isNonMember: boolean) => {
    const setFunction = isNonMember
      ? setNonMemberExpandedSections
      : setExpandedSections;

    setFunction((prev) => {
      const newSet = new Set(prev);

      if (newSet.has(title)) {
        newSet.delete(title);
      } else {
        newSet.add(title);
      }

      return newSet;
    });
  }, []);

  const renderSectionHeader = useCallback(
    ({ section }: { section: any }, isNonMember: boolean) => {
      const sectionTitle = section?.title || "";

      // Just render a simple text header without dropdown functionality
      return (
        <View className="flex-row items-center my-4">
          <Typography color="#8F8F8F" weight="400" size={18}>
            {sectionTitle}
          </Typography>
        </View>
      );
    },

    [],
  );

  // Handler for chat press - uses the reusable hook for proper conversation handling
  const handleChatPress = useCallback(
    (contact: ContactItem) => {
      if (contact?.user_id) {
        navigateToChat({
          user_id: contact.user_id,
          name: contact.name,
          first_name: (contact as any).first_name,
          last_name: (contact as any).last_name,
          profile_image_url: contact.profile_image_url,
          image_url: contact.image_url,
        });
      }
    },
    [navigateToChat],
  );

  const renderItem = useCallback(
    (
      {
        item,
        section,
        index,
      }: { item: ContactItem; section: Section; index: number },
      isNonMember: boolean,
    ) => {
      // Always show items - no need to check expanded sections since letter sections are not expandable
      const isLast = index === section.data.length - 1;
      const isSelected =
        selectedContacts?.includes(item.user_id || item.id) || false;

      return (
        <UserContactCard
          item={item}
          nonMember={isNonMember}
          notInfavorite={notInfavorite}
          showIcons={showIcons || true}
          onSelectItem={onSelectItem}
          onChatPress={handleChatPress}
          customRightItem={customRightItem}
          isLast={isLast}
          showCheckbox={showCheckbox}
          isSelected={isSelected}
        />
      );
    },
    [
      notInfavorite,
      showIcons,
      onSelectItem,
      handleChatPress,
      customRightItem,
      showCheckbox,
      selectedContacts,
    ],
  );

  // Show loading state while fetching contacts
  // if (isLoadingContacts) {
  // 	return (
  // 		<View className="justify-center items-center mt-[200px] px-10">
  // 			<ActivityIndicator size="large" color={Colors.white.main} />
  // 			<Typography align="center" weight="500" size={18} color={Colors.white.dark} style={{ marginTop: 16 }}>
  // 				Loading contacts...
  // 			</Typography>
  // 		</View>
  // 	);
  // }

  // Use Redux contacts with MMKV fallback for better persistence
  // Ensure displayContacts is always a valid array with sections that have data arrays
  const displayContacts = (
    contacts && contacts.length > 0 ? contacts : mmkvContacts || []
  ).filter((section: any) => section && Array.isArray(section.data));

  // Filter contacts based on search query
  const filteredDisplayContacts = useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) {
      return displayContacts;
    }

    const query = searchQuery.toLowerCase().trim();

    return displayContacts
      .map((section: Section) => ({
        ...section,
        data: section.data.filter((contact: ContactItem) =>
          contact.name?.toLowerCase().includes(query),
        ),
      }))
      .filter((section: Section) => section.data.length > 0);
  }, [displayContacts, searchQuery]);

  // Filter non-member contacts based on search query
  const filteredNonMembers = useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) {
      return nonMembers;
    }

    const query = searchQuery.toLowerCase().trim();

    return nonMembers
      .map((section: Section) => ({
        ...section,
        data: section.data.filter((contact: ContactItem) =>
          contact.name?.toLowerCase().includes(query),
        ),
      }))
      .filter((section: Section) => section.data.length > 0);
  }, [nonMembers, searchQuery]);

  // Only show "Allow access" button if permission is NOT granted
  // If permission is granted but no contacts, it means they're still loading or there are no contacts
  if (
    hasPermission === false &&
    (!displayContacts || displayContacts.length === 0)
  ) {
    return (
      <View className="justify-center space-y-4 mt-[200px] items-center px-10">
        <Typography align="center" weight="500" size={18} color="#b5b5b5">
          You have not granted KudiCall access to your contacts
        </Typography>
        <AppButton
          handlePress={handleAllowAccess}
          height={56}
          style={{ width: 200, marginTop: 24 }}
          title="Allow access"
        />
      </View>
    );
  }

  // Show loading state ONLY during initial device contact fetch
  // Once device contacts are loaded, show them even if API sync is still in progress
  const hasAnyContacts =
    (displayContacts && displayContacts.length > 0) ||
    (nonMembers && nonMembers.length > 0);

  if (
    hasPermission === true &&
    isLoadingContacts &&
    !deviceContactsLoaded &&
    !hasAnyContacts
  ) {
    return (
      <View className="justify-center items-center mt-[200px] px-10">
        <ActivityIndicator size="large" color={Colors.white.main} />
        <Typography
          align="center"
          weight="500"
          size={18}
          color={Colors.white.dark}
          style={{ marginTop: 16 }}
        >
          Loading contacts...
        </Typography>
      </View>
    );
  }

  const contactLength =
    filteredDisplayContacts?.reduce(
      (acc: any, section: { data?: any[] }) =>
        acc + (section?.data?.length || 0),
      0,
    ) || 0;

  const nonContactLength =
    filteredNonMembers?.reduce(
      (acc: any, section: { data?: any[] }) =>
        acc + (section?.data?.length || 0),
      0,
    ) || 0;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 200, marginTop: 5 }}>
      {syncError && (
        <View className="px-4 py-2 mb-4">
          <Typography size={14} weight="400" color="#F97066" align="center">
            {syncError}
          </Typography>
        </View>
      )}
      <View>
        <TouchableOpacity 
          onPress={() => setOnKudiCallExpanded((prev) => !prev)}
          activeOpacity={0.6}
        >
          <View className="flex-row items-center my-4 justify-between">
            <View className="flex-row items-center" style={{ gap: 8 }}>
              <Typography color="#8F8F8F" weight="400" size={18}>
                {`My contacts on KudiCall (${contactLength})`}
              </Typography>
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleRefreshKudiCallContacts();
                }}
                disabled={
                  isSyncingKudiCallContacts ||
                  isFetchingKudiCallContacts ||
                  isManuallyRefreshing
                }
                style={{ padding: 4 }}
              >
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <Feather name="refresh-cw" size={18} color={"#8F8F8F"} />
                </Animated.View>
              </TouchableOpacity>
            </View>
            <Feather
              name={onKudiCallExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color="#8F8F8F"
            />
          </View>
        </TouchableOpacity>
        {onKudiCallExpanded && (
          <>
            {/* Skeleton Loader - Show when syncing and no contacts yet */}
            {(isSyncingKudiCallContacts ||
              isFetchingKudiCallContacts ||
              isManuallyRefreshing) &&
              filteredDisplayContacts.length === 0 && (
                <View style={{ paddingHorizontal: 16 }}>
                  <UserContactsLoader count={6} />
                </View>
              )}
            {/* Empty State with Debug Info */}
            {!isSyncingKudiCallContacts &&
              !isFetchingKudiCallContacts &&
              filteredDisplayContacts.length === 0 &&
              allMatchedContacts.length === 0 &&
              convertedContacts &&
              convertedContacts.length > 0 && (
                <View style={{ paddingHorizontal: 16, paddingVertical: 20 }}>
                  <View
                    style={{
                      backgroundColor: "#1A1A1A",
                      borderRadius: 12,
                      padding: 16,
                      borderWidth: 1,
                      borderColor: "#2A2A2A",
                    }}
                  >
                    <Typography
                      size={16}
                      weight="600"
                      color="#FFA500"
                      style={{ marginBottom: 12 }}
                    >
                      🔍 No Matches Found
                    </Typography>

                    <Typography
                      size={14}
                      weight="400"
                      color="#B0B0B0"
                      style={{ marginBottom: 16, lineHeight: 20 }}
                    >
                      We synced {convertedContacts.length} contacts with the
                      backend, but none matched KudiCall users.
                    </Typography>

                    <Typography
                      size={12}
                      weight="400"
                      color="#8F8F8F"
                      style={{ marginTop: 12, fontStyle: "italic" }}
                    >
                      💡 Tip: Contacts must have valid phone numbers in
                      international format to match.
                    </Typography>
                  </View>
                </View>
              )}

            <SectionList
              sections={filteredDisplayContacts as Section[]}
              renderSectionHeader={({ section }) =>
                renderSectionHeader({ section }, false)
              }
              keyExtractor={(item, index) => {
                // Create unique key by combining multiple fields
                const id = item.id || "";
                const userId = item.user_id || "";
                const name = item.name || "";
                const phone =
                  (item as any).phone_number || (item as any).phone || "";
                // Combine all fields to ensure uniqueness
                return `contact-${id}-${userId}-${name}-${phone}-${index}`.replace(
                  /\s+/g,
                  "-",
                );
              }}
              stickySectionHeadersEnabled={false}
              renderItem={({ item, section, index }) =>
                renderItem({ item, section, index }, false)
              }
              scrollEnabled={false}
            />
          </>
        )}
      </View>

      <View style={{ marginTop: 20 }}>
        <MemoizedExpandHeader
          handlePress={() => setNonMemberExpanded((prev) => !prev)}
          visible={nonMemberExpanded}
          title={`My contacts not on KudiCall (${String(nonContactLength || 0)})`}
        />

        {nonMemberExpanded && (
          <SectionList
            showsVerticalScrollIndicator={false}
            sections={filteredNonMembers as Section[]}
            renderSectionHeader={({ section }) =>
              renderSectionHeader({ section }, true)
            }
            contentContainerStyle={{ paddingBottom: 300 }}
            keyExtractor={(item, index) => {
              // Create unique key by combining multiple fields
              const id = item.id || "";
              const userId = item.user_id || "";
              const name = item.name || "";
              const phone =
                (item as any).phone_number || (item as any).phone || "";
              // Combine all fields to ensure uniqueness
              return `nonmember-${id}-${userId}-${name}-${phone}-${index}`.replace(
                /\s+/g,
                "-",
              );
            }}
            stickySectionHeadersEnabled={false}
            renderItem={({ item, section, index }) =>
              renderItem({ item, section, index }, true)
            }
            scrollEnabled={false}
          />
        )}
      </View>
    </ScrollView>
  );
};

export default React.memo(UserContacts);
