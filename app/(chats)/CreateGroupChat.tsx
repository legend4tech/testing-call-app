import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import { SearchIcon } from "@/components/icons/SearchIcon";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import TopHeader from "@/components/ui/TopHeader";
import UserContacts from "@/components/ui/UserContacts";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { SelectedContact } from "@/helpers/types/types";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";

import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  { id: 1, label: "My contacts", key: "My contacts" },
  { id: 2, label: "My customers", key: "My customers" },
];
const CreateGroupChat = () => {
  const [active, setActive] = useState(1);
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState("");
  const { selectedContacts: selectedContactsParam } = useLocalSearchParams();

  // Store full contact objects for later use (creating group)
  const [fullSelectedContacts, setFullSelectedContacts] = useState<
    SelectedContact[]
  >([]);

  // Extract IDs for checkbox rendering
  const selectedContactIds = useMemo(
    () => fullSelectedContacts.map((c) => c.user_id),
    [fullSelectedContacts]
  );

  // Parse passed contacts from NewChat on mount
  useEffect(() => {
    if (selectedContactsParam) {
      try {
        const parsed = JSON.parse(
          selectedContactsParam as string
        ) as SelectedContact[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setFullSelectedContacts(parsed);
          console.log("📱 Received", parsed.length, "pre-selected contacts");
        }
      } catch (error) {
        console.error("Error parsing selectedContacts:", error);
      }
    }
  }, [selectedContactsParam]);

  const handleContactSelect = useCallback((contact: any) => {
    const contactId = contact.user_id || contact.id;

    setFullSelectedContacts((prev) => {
      const isAlreadySelected = prev.some((c) => c.user_id === contactId);

      if (isAlreadySelected) {
        // Deselect if already selected
        return prev.filter((c) => c.user_id !== contactId);
      } else {
        // Select if not selected - store the full contact object
        const newContact: SelectedContact = {
          user_id: contactId,
          name: contact.name || contact.first_name || "User",
          first_name: contact.first_name,
          last_name: contact.last_name,
          profile_image_url: contact.profile_image_url || contact.image_url,
          image_url: contact.image_url,
          phone: contact.phone,
        };
        return [...prev, newContact];
      }
    });
  }, []);

  const renderTabScene = useCallback(
    (tabId: number) => {
      switch (tabId) {
        case 1:
          return (
            <UserContacts
              showCheckbox={true}
              selectedContacts={selectedContactIds}
              onSelectItem={handleContactSelect}
              searchQuery={searchText}
            />
          );
        case 2:
          return <Typography>uu</Typography>;

        default:
          return null;
      }
    },
    [selectedContactIds, handleContactSelect, searchText]
  );

  return (
    <Wrapper paddingH={0}>
      <View className="px-4">
        <TopHeader
          title="Add group members"
          otherStyle={{ paddingHorizontal: 0 }}
        />
      </View>
      <View className="px-4">
        <Typography
          size={16}
          weight="600"
          style={{ color: Colors.white.dark, marginBottom: 16 }}
        >
          Select contacts to add to your group
        </Typography>

        <MainSearchBar
          sufixElement={
            <SearchIcon width={24} height={24} color={Colors.gray.medium} />
          }
          onSearch={setSearchText}
          placeholder="Search by name, category, user id"
          searchable={true}
          value={searchText}
        />
      </View>
      <View className="pb-5 pt-0">
        <SwipeableTabs
          tabs={tabs}
          renderScene={renderTabScene}
          showSeeMore={false}
          activeColor={Colors.white.mediumLight}
          inactiveColor="#8F8F8F"
          indicatorColor="#ECECEC"
          height="100vh"
          onTabChange={setActive}
          activeTab={active}
        />
      </View>
      <View
        style={{
          position: "absolute",
          right: 20,
          left: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          bottom: insets.bottom,
        }}
      >
        <AppButton
          title="Cancel"
          variant="secondary"
          // onPress={() => {}}
          style={{ width: "48%" }}
        />
        <AppButton
          title={`Add ${fullSelectedContacts.length > 0 ? `(${fullSelectedContacts.length})` : "members"}`}
          disabled={fullSelectedContacts.length === 0}
          // onPress={() => {}}
          style={{ width: "48%" }}
        />
      </View>
    </Wrapper>
  );
};
export default CreateGroupChat;
