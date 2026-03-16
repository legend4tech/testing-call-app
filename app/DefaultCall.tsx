import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { ScanIcon } from "@/components/icons/ScanIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import FloatingActionButton from "@/components/ui/homeModules/FloatingActionButton";
import { Keywords } from "@/components/ui/Keywords";
import MainSearchBar from "@/components/ui/MainSearchBar";
import MyCustomers from "@/components/ui/MyCustomers";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import UserContacts from "@/components/ui/UserContacts";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { customers } from "@/data/dummyData";
import { ConversationDto, MessageDto } from "@/helpers/types/chats/chat.type";
import { forwardMessage as forwardMessageAPI } from "@/helpers/utils/chatApi";
import EventBus from "@/helpers/utils/eventBus";
import showToast from "@/helpers/utils/showToast";
import { groupCustomersByAlphabet } from "@/helpers/utils/vendorsAlgorithm";
import useGetKudibook from "@/hooks/store/useGetKudibook";
import useGetKeywords from "@/hooks/useGetKeywords";
import useToggleSearchbar from "@/hooks/useToggleSearchbar";
import { RootState } from "@/redux/store";
import { chatDB } from "@/services/database/chatDatabase";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Animated, Image, Platform, ScrollView, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";

const allTabs = [
	{ id: 1, label: "Keywords", key: "keywords" },
	{ id: 2, label: "KudiBook", key: "kudibook" },
	{ id: 3, label: "Contacts", key: "contacts" },
	{ id: 4, label: "My customers", key: "mycustomers" },
];


type ContactItem = {
	id: string;
	name: string;
	user_id?: string;
	profile_image_url?: string;
	image_url?: string;
	isOnKudiCall?: boolean;
};

const DefaultCall: React.FC = () => {
	const userInfo = useSelector((state: RootState) => state.user.userInfo);
	const currentUserId = userInfo?.id;
	const queryClient = useQueryClient();
	
	// Only fetch keywords when on keywords tab (lazy loading)
	const { data: keyWord, isPending } = useGetKeywords();
	
	// Only fetch kudibook when on kudibook tab (lazy loading)
	const { getKudibook, isGettingKudibook } = useGetKudibook();
	
	const [active, setActive] = useState(1);
	const [selectedContacts, setSelectedContacts] = useState<ContactItem[]>([]);
	const [searchQuery, setSearchQuery] = useState("");
	const { routeName, showContacts, selectedCategoryName, forwardMessage, messageId, messageType, messageText, messageData, shareContact } =
		useLocalSearchParams<{
			routeName?: string;
			showContacts?: string;
			selectedCategoryName?: string;
			forwardMessage?: string;
			messageId?: string;
			messageType?: string;
			messageText?: string;
			messageData?: string;
			shareContact?: string;
		}>();
	const router = useRouter();

	// Filter tabs to only show "My customers" if user has a store
	const tabs = useMemo(() => {
		if (userInfo?.store_id) {
			return allTabs; // Show all tabs including "My customers"
		}
		return allTabs.filter((tab) => tab.id !== 4); // Hide "My customers" tab
	}, [userInfo?.store_id]);

	// Use the reusable search bar toggle hook
	const { showSearchBar, toggleSearchBar, searchBarOpacity, searchBarMaxHeight } = useToggleSearchbar({
		animationType: "fade-expand",
		expandHeight: 100,
	});

	// Dynamic placeholder based on active tab
	const searchPlaceholder = useMemo(() => {
		switch (active) {
			case 1:
				return "Search keywords...";
			case 2:
				return "Search KudiBook...";
			case 3:
				return "Search contacts...";
			case 4:
				return "Search customers...";
			default:
				return "Search...";
		}
	}, [active]);

	const goBack = () => router.replace("/(tabs)/Home");

	useEffect(() => {
		if (routeName === "favorite" || showContacts === "true") {
			setActive(3);
		}
	}, [routeName, showContacts]);

	// Ensure active tab is valid if customer tab is removed
	useEffect(() => {
		const maxTabId = Math.max(...tabs.map((tab) => tab.id));
		if (active > maxTabId) {
			setActive(maxTabId);
		}
	}, [tabs, active]);

	const navigateKeyword = useCallback((keywordId: any) => {
		router.push({
			pathname: "/(buy)/BeforeYouCall",
			params: {
				callee_id: keywordId,
				call_type: "audio",
				id_type: "keyword_id",
				source: "keyword",
				call_ui_type: "keyword",
			},
		});
	}, [router]);

	const groupedCustomers = useMemo(() => groupCustomersByAlphabet(customers), []);
	// Handle contact selection for forwarding
	const handleContactSelect = useCallback(
		(contact: ContactItem) => {
			// For sharing or forwarding, add to the selected list (mirror forwarding UX)
			if (shareContact === "true" || forwardMessage === "true") {
				const isAlreadySelected = selectedContacts.some((c) => c.id === contact.id || c.user_id === contact.user_id);
				if (!isAlreadySelected) {
					setSelectedContacts((prev) => [...prev, contact]);
				}
				return;
			}
		},
		[forwardMessage, selectedContacts, shareContact]
	);

	// Share selected contact(s) back to ChatBoard
	const handleShareContact = useCallback(() => {
		if (selectedContacts.length === 0) {
			Alert.alert("Error", "Please select at least one contact to share");
			return;
		}

		// Send all selected contacts, not just the first one
		selectedContacts.forEach((contact, index) => {
			// Add a small delay between emissions to avoid race conditions
			setTimeout(() => {
				EventBus.emit("contact_selected", {
					contact: {
						user_id: contact.user_id || contact.id,
						name: contact.name,
						phone: (contact as any).phone,
						profile_image_url: contact.profile_image_url || contact.image_url,
					},
				});
			}, index * 100); // 100ms delay between each contact
		});

		router.back();
		const contactCount = selectedContacts.length;
		showToast("success", contactCount === 1 ? "Contact shared" : `${contactCount} contacts shared`);
	}, [selectedContacts, router]);

	// Handle removing a selected contact
	const handleRemoveContact = useCallback((contactId: string) => {
		setSelectedContacts((prev) => prev.filter((c) => c.id !== contactId && c.user_id !== contactId));
	}, []);

  // Handle forwarding message - Optimistic update (like WhatsApp)
  const handleForward = useCallback(async () => {
    if (!messageId || selectedContacts.length === 0) {
      Alert.alert("Error", "Please select at least one contact to forward to");
      return;
    }

		// Parse the original message data
		let originalMessageData: any = null;
		if (messageData) {
			try {
				originalMessageData = JSON.parse(messageData);
			} catch (e) {
				console.error("Failed to parse messageData:", e);
			}
		}

		// Separate contacts into user_ids (recipient_ids) and store_ids
		const recipientIds: string[] = [];
		const storeIds: string[] = [];

		for (const contact of selectedContacts) {
			if (contact.user_id) {
				recipientIds.push(contact.user_id);
			} else if (contact.id) {
				console.warn("⚠️ Contact missing user_id, treating as potential store:", contact.name, contact.id);
			}
		}

		if (recipientIds.length === 0 && storeIds.length === 0) {
			Alert.alert("Error", "No valid contacts selected. Please select contacts with valid user IDs.", [{ text: "OK" }]);
			return;
		}

    // FIRST: Check for existing conversations BEFORE navigation
    // This ensures we use the correct conversation ID
    let existingConversations: ConversationDto[] = [];
    const contactToConversationMap = new Map<string, ConversationDto>();

    if (currentUserId) {
      try {
        await chatDB.initialize();
        existingConversations = await chatDB.getConversations(currentUserId);

        // Map contacts to their existing conversations
        for (const contact of selectedContacts) {
          if (!contact.user_id) continue;
          const existingConv = existingConversations.find(
            (c) => c.other_participant_id === contact.user_id
          );
          if (existingConv) {
            contactToConversationMap.set(contact.user_id, existingConv);
            console.log(
              "📋 [DefaultCall] Found existing conversation for:",
              contact.name,
              "->",
              existingConv.id
            );
          }
        }
      } catch (e) {
        console.warn("Failed to check existing conversations:", e);
      }
    }

    // Navigate IMMEDIATELY - use existing conversation ID if available
    const firstContact = selectedContacts[0];
    if (firstContact && firstContact.user_id) {
      const existingConv = contactToConversationMap.get(firstContact.user_id);
      const navigationConversationId =
        existingConv?.id ||
        `temp-forward-${firstContact.user_id}-${Date.now()}`;

      router.push({
        pathname: "/(chats)/ChatBoard",
        params: {
          chatId: firstContact.user_id,
          chatType: "user",
          conversationId: navigationConversationId,
          recipientId: firstContact.user_id,
          recipientName: firstContact.name,
          data: JSON.stringify({
            id: firstContact.user_id,
            name: firstContact.name,
            profile_image_url:
              firstContact.profile_image_url || firstContact.image_url,
          }),
        },
      });

			// Show success immediately
			showToast("success", `Message forwarded to ${selectedContacts.length} conversation(s)`);
		} else {
			Alert.alert("Error", "Unable to forward message. Please try again.");
			return;
		}

    // OPTIMISTIC UPDATE: Save forwarded messages in background (non-blocking)
    // This happens AFTER navigation so it doesn't delay the user
    if (currentUserId && originalMessageData) {
      const now = new Date().toISOString();
      const processedConversationIds = new Set<string>();

      // Run SQLite operations in background - don't await
      (async () => {
        try {
          await chatDB.initialize();

					// Create optimistic forwarded messages for each contact
					for (const contact of selectedContacts) {
						if (!contact.user_id) continue;

            // Use existing conversation ID if available, otherwise create temp one
            const existingConv = contactToConversationMap.get(contact.user_id);
            const conversationId =
              existingConv?.id ||
              `temp-forward-${contact.user_id}-${Date.now()}`;
            const tempMessageId = `temp-forward-msg-${contact.user_id}-${Date.now()}-${Math.random()}`;

            // Create optimistic forwarded message
            const optimisticMessage: MessageDto & {
              is_forwarded?: boolean;
              file_size?: number;
              mime_type?: string;
              file_duration?: number;
            } = {
              id: tempMessageId,
              conversation_id: conversationId,
              sender_id: currentUserId,
              sender_name:
                (userInfo as any)?.name ||
                (userInfo as any)?.full_name ||
                "You",
              sender_full_name:
                (userInfo as any)?.full_name ||
                (userInfo as any)?.name ||
                "You",
              sender_profile_image_url:
                (userInfo as any)?.profile_image_url || null,
              message_text:
                originalMessageData.message_text || messageText || null,
              message_type:
                originalMessageData.message_type || messageType || "text",
              file_name: originalMessageData.file_name || null,
              file_url: originalMessageData.file_url || null,
              created_at: now,
              read_at: null,
              is_forwarded: true,
              file_size: originalMessageData.file_size || undefined,
              mime_type: originalMessageData.mime_type || undefined,
              file_duration: originalMessageData.file_duration || undefined,
            };

            // Save optimistic message to SQLite (background)
            await chatDB.saveMessage(
              optimisticMessage,
              currentUserId,
              "pending"
            );
            console.log(
              "💾 [DefaultCall] Saved optimistic forwarded message:",
              tempMessageId
            );

            if (existingConv) {
              // Update existing conversation with new last message
              await chatDB.saveConversation(
                {
                  ...existingConv,
                  last_message_preview:
                    optimisticMessage.message_text || "[Media]",
                  last_message_type: optimisticMessage.message_type,
                  last_message_at: now,
                  last_message_created_at: now,
                },
                currentUserId
              );
              processedConversationIds.add(existingConv.id);
            } else {
              // Create new conversation only if one doesn't exist
              const newConv: ConversationDto = {
                id: conversationId,
                conversation_type: "user",
                created_at: now,
                updated_at: now,
                last_message_at: now,
                last_message_created_at: now,
                last_message_preview:
                  optimisticMessage.message_text || "[Media]",
                last_message_type: optimisticMessage.message_type,
                other_participant_id: contact.user_id,
                other_participant_name: contact.name || "User",
                other_participant_full_name: contact.name || "User",
                other_participant_profile_image_url:
                  contact.profile_image_url || contact.image_url || null,
                unread_count: 0,
                room_name: `chat-${conversationId}`,
              };
              await chatDB.saveConversation(newConv, currentUserId);
              processedConversationIds.add(conversationId);
            }
          }

          // Invalidate queries AFTER saving (in background)
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ["conversations"] });
            for (const convId of processedConversationIds) {
              queryClient.invalidateQueries({ queryKey: ["messages", convId] });
            }
          }, 100);
        } catch (dbError) {
          console.error(
            "❌ Failed to save optimistic forwarded messages:",
            dbError
          );
        }
      })();
    }

		// Run API call in background (don't block UI)
		// This will update the optimistic messages with real IDs when it succeeds
		(async () => {
			try {
				console.log("📤 [DefaultCall] Forwarding message via API (background):", {
					message_id: messageId,
					recipient_ids: recipientIds.length,
					store_ids: storeIds.length,
				});

				const response = await forwardMessageAPI({
					message_id: messageId,
					...(recipientIds.length > 0 && { recipient_ids: recipientIds }),
					...(storeIds.length > 0 && { store_ids: storeIds }),
				});

        if (response && response.length > 0 && currentUserId) {
          try {
            await chatDB.initialize();

            // Update optimistic messages with real data from API response
            for (const forwardedMessage of response) {
              if (!forwardedMessage.id || !forwardedMessage.conversation_id)
                continue;

              // Save the real message from API (synced status)
              await chatDB.saveMessage(
                forwardedMessage,
                currentUserId,
                "synced"
              );

              // Update conversation with data from API response
              const conversations =
                await chatDB.getConversations(currentUserId);

              // Find conversation by ID or by other_participant_id
              const targetConv = conversations.find(
                (c) =>
                  c.id === forwardedMessage.conversation_id ||
                  c.other_participant_id === forwardedMessage.sender_id
              );

              if (targetConv) {
                await chatDB.saveConversation(
                  {
                    ...targetConv,
                    id: forwardedMessage.conversation_id,
                    last_message_preview:
                      forwardedMessage.message_text || "[Media]",
                    last_message_type: forwardedMessage.message_type,
                    last_message_at: forwardedMessage.created_at,
                    last_message_created_at: forwardedMessage.created_at,
                  },
                  currentUserId
                );
              }
            }

            // Invalidate to refresh with real data
            queryClient.invalidateQueries({ queryKey: ["conversations"] });
            for (const msg of response) {
              if (msg.conversation_id) {
                queryClient.invalidateQueries({
                  queryKey: ["messages", msg.conversation_id],
                });
              }
            }
          } catch (updateError) {
            console.error(
              "❌ Failed to update optimistic messages with real IDs:",
              updateError
            );
          }
        }
      } catch (error: any) {
        console.error("❌ [DefaultCall] Background API forward failed:", error);
        // Mark pending messages as failed so user can retry
        if (currentUserId) {
          try {
            await chatDB.initialize();
            // Update pending messages to show they failed to sync
            // User will see them as "not sent" and can retry
            console.warn(
              "⚠️ Forward failed - messages will show as pending until retry"
            );
          } catch {
            // Ignore
          }
        }
      }
    })();
  }, [
    messageId,
    selectedContacts,
    router,
    currentUserId,
    queryClient,
    messageData,
    messageType,
    messageText,
    userInfo,
  ]);

	const renderTabScene = useCallback(
		(tabId: number) => {
			switch (tabId) {
				case 1:
					return <Keywords loading={isPending} taxonomy={keyWord?.data?.categories || []} dataSource="keyword" searchQuery={searchQuery} />;
				case 2:
					return (
						<Keywords
							loading={isGettingKudibook}
							handleKeywordCallBtnClick={navigateKeyword}
							taxonomy={getKudibook?.data?.categories || []}
							dataSource="kudibook"
							searchQuery={searchQuery}
						/>
					);
				case 3:
					return (
						<UserContacts
							showIcons={true}
							notInfavorite={routeName === "favorite"}
							onSelectItem={forwardMessage === "true" || shareContact === "true" ? handleContactSelect : undefined}
							searchQuery={searchQuery}
						/>
					);
				case 4:
					return <MyCustomers customers={groupedCustomers} selectedCategoryName={selectedCategoryName} />;
				default:
					return null;
			}
		},
		[
			groupedCustomers,
			keyWord?.data?.categories,
			getKudibook?.data?.categories,
			isPending,
			isGettingKudibook,
			routeName,
			forwardMessage,
			shareContact,
			handleContactSelect,
			searchQuery,
			navigateKeyword,
			selectedCategoryName,
		]
	);

	const handleFloatingActionButtonPress = () => {
		if (active === 1) {
			router.push("/(call)/SuggestKeyword");
		} else if (active === 3) {
			router.push("/(call)/AddContact");
		} else if (active === 4 && userInfo?.store_id) {
			router.push("/(call)/AddCustomer");
		}
	};

	// Check if customer tab exists
	const hasCustomerTab = tabs.some((tab) => tab.id === 4);

	return (
		<Wrapper paddingH={0}>
			<>

				<View className="h-full w-full mt-2 py-[10px] flex-1 bg-primary">
					<View className="flex-row w-full overflow-hidden items-center px-3.5 justify-between mb-">
						<View className="flex-row items-center">
							{Platform.OS === "android" && <BackButton handlePress={goBack} otherStyles="width: 10%" />}
							<Typography
								size={20}
								weight="700"
								style={{
									marginLeft: Platform.OS === "android" ? 10 : 0,
									color: Colors.white.dark,
								}}>
								{forwardMessage === "true" ? "Forward to" : shareContact === "true" ? "Share contact" : "Select user"}
							</Typography>
						</View>
						<View className="flex-row items-center gap-x-2">
							<TouchableOpacity className="w-11 h-11 rounded-full bg-black-800 flex-row justify-center items-center" onPress={toggleSearchBar}>
								<SearchIcon width={24} height={24} color={Colors.white.main} />
							</TouchableOpacity>
							<TouchableOpacity
								className="w-11 h-11 rounded-full bg-black-800 flex-row justify-center items-center"
								onPress={() => router.push("/(chats)/NewChatCodeScane")}>
								<ScanIcon />
							</TouchableOpacity>
						</View>
					</View>
					{/* Forward Button - Only show when forwarding and contacts are selected */}
					{forwardMessage === "true" && selectedContacts.length > 0 && (
						<View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
							<TouchableOpacity
								onPress={handleForward}
								style={{
									backgroundColor: Colors.white.main,
									paddingVertical: 14,
									paddingHorizontal: 24,
									borderRadius: 12,
									alignItems: "center",
									justifyContent: "center",
								}}>
								<Typography size={16} weight="600" style={{ color: Colors.primary.main }}>
									Forward to {selectedContacts.length} {selectedContacts.length === 1 ? "contact" : "contacts"}
								</Typography>
							</TouchableOpacity>
						</View>
					)}
					{/* Share Contact Button - Only show when sharing and contacts are selected */}
					{shareContact === "true" && selectedContacts.length > 0 && (
						<View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
							<TouchableOpacity
								onPress={handleShareContact}
								style={{
									backgroundColor: Colors.white.main,
									paddingVertical: 14,
									paddingHorizontal: 24,
									borderRadius: 12,
									alignItems: "center",
									justifyContent: "center",
								}}>
								<Typography size={16} weight="600" style={{ color: Colors.primary.main }}>
									Share {selectedContacts.length} {selectedContacts.length === 1 ? "contact" : "contacts"}
								</Typography>
							</TouchableOpacity>
						</View>
					)}
					{/* Selected Contacts Bar - Only show when forwarding */}
					{(forwardMessage === "true" || shareContact === "true") && selectedContacts.length > 0 && (
						<View
							style={{
								paddingHorizontal: 14,
								paddingTop: 12,
								paddingBottom: 8,
							}}>
							<ScrollView
								horizontal
								showsHorizontalScrollIndicator={false}
								contentContainerStyle={{
									flexDirection: "row", // Horizontal layout for all contacts
									gap: 24, // gap-x-6 equivalent (6 * 4 = 24px)
									alignItems: "flex-start",
								}}>
								{selectedContacts.map((contact) => {
									const imageUrl = contact.profile_image_url || contact.image_url;
									const initials = contact.name
										? contact.name
												.split(" ")
												.map((n) => n[0])
												.join("")
												.toUpperCase()
												.slice(0, 2)
										: "?";

									return (
										<View
											key={contact.id || contact.user_id}
											style={{
												flexDirection: "column", // Image and name stacked vertically
												alignItems: "center",
												marginRight: 16, // Space between contacts
												width: 70, // Fixed width for each contact item
											}}>
											{/* Contact Image with Close Icon */}
											<View
												style={{
													position: "relative",
													width: 50,
													height: 50,
													marginBottom: 6,
												}}>
												{imageUrl ? (
													<Image
														source={{ uri: imageUrl }}
														style={{
															width: 50,
															height: 50,
															borderRadius: 25,
														}}
														resizeMode="cover"
													/>
												) : (
													<View
														style={{
															width: 50,
															height: 50,
															borderRadius: 25,
															backgroundColor: Colors.gray.medium,
															justifyContent: "center",
															alignItems: "center",
														}}>
														<Typography size={16} weight="600" style={{ color: Colors.white.main }}>
															{initials}
														</Typography>
													</View>
												)}
												{/* Close Icon positioned on top of image */}
												<TouchableOpacity
													onPress={() => handleRemoveContact(contact.id || contact.user_id || "")}
													style={{
														position: "absolute",
														top: -4,
														right: -4,
														width: 20,
														height: 20,
														borderRadius: 10,
														backgroundColor: Colors.white.main,
														justifyContent: "center",
														alignItems: "center",
														borderWidth: 1,
														borderColor: Colors.gray.light,
														zIndex: 10,
													}}>
													<Ionicons name="close" size={12} color={Colors.gray.dark} />
												</TouchableOpacity>
											</View>
											{/* Contact Name below image */}
											<Typography
												size={12}
												weight="500"
												style={{
													color: Colors.white.main,
													textAlign: "center",
													maxWidth: 70,
												}}
												numberOfLines={2}>
												{contact.name}
											</Typography>
										</View>
									);
								})}
							</ScrollView>
						</View>
					)}
					<Animated.View
						style={{
							opacity: searchBarOpacity,
							maxHeight: searchBarMaxHeight,
							overflow: "hidden",
						}}
						pointerEvents={showSearchBar ? "auto" : "none"}
						className="flex-row w-full  px-3 items-center justify-between">
						<View className="flex-1  pt-3">
							<MainSearchBar searchable={true} value={searchQuery} onSearch={setSearchQuery} placeholder={searchPlaceholder} />
						</View>
					</Animated.View>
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
				</View>
				{(active === 1 || active === 3 || (active === 4 && hasCustomerTab)) && <FloatingActionButton onPress={handleFloatingActionButtonPress} />}
			</>
		</Wrapper>
	);
};

export default DefaultCall;
