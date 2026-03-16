import { Colors } from "@/constants/Colors";
import Typography from "@/components/formatting/Typography";
import { SearchIcon } from "@/components/icons/SearchIcon";
import React, { useCallback, useEffect, useRef } from "react";
import { Dimensions, LayoutChangeEvent, Pressable, ScrollView, StyleSheet, View } from "react-native";
import PagerView from "react-native-pager-view";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export interface MainTab {
	id: number;
	label: string;
	key: string;
}

export interface VendorProfileMainTabsProps {
	tabs: MainTab[];
	activeTab: number;
	onTabChange: (tabId: number) => void;
	renderScene: (tabId: number) => React.ReactNode;
	tabsStyle?: object;
	tabStyle?: object;
	textStyle?: object;
	textActiveStyle?: object;
	searchIconContainer?: object;
	shouldShowSearchIcon?: boolean;
	showSearch?: boolean;
	onSearchPress?: () => void;
}

/**
 * Swipeable main tabs (Products, Services, Reviews, Business profile) using PagerView.
 * Uses native ViewPager for reliable horizontal swiping with nested ScrollViews.
 */
export const VendorProfileMainTabs: React.FC<VendorProfileMainTabsProps> = ({
	tabs,
	activeTab,
	onTabChange,
	renderScene,
	tabsStyle,
	tabStyle,
	textStyle,
	textActiveStyle,
	searchIconContainer,
	shouldShowSearchIcon = true,
	showSearch = false,
	onSearchPress,
}) => {
	const pagerRef = useRef<PagerView>(null);
	const tabScrollRef = useRef<ScrollView>(null);
	const tabLayouts = useRef<{ x: number; width: number }[]>([]);
	const scrollViewWidth = useRef(SCREEN_WIDTH);

	// Center the active tab in the tab bar (like category tabs)
	const centerTab = useCallback(
		(index: number, animated = true) => {
			const layout = tabLayouts.current[index];
			if (!layout || !tabScrollRef.current) return;

			const tabCenter = layout.x + layout.width / 2;
			const viewportCenter = scrollViewWidth.current / 2;
			let scrollToX = Math.max(0, tabCenter - viewportCenter);

			tabScrollRef.current.scrollTo({ x: scrollToX, animated });
		},
		[]
	);

	// Sync pager when activeTab changes externally (e.g. tab tap)
	useEffect(() => {
		if (pagerRef.current && activeTab >= 0 && activeTab < tabs.length) {
			requestAnimationFrame(() => {
				pagerRef.current?.setPage(activeTab);
			});
		}
	}, [activeTab, tabs.length]);

	// Scroll tab bar to center active tab when it changes
	useEffect(() => {
		const attemptCenter = () => {
			const layout = tabLayouts.current[activeTab];
			if (layout?.width && layout?.x !== undefined && tabScrollRef.current) {
				centerTab(activeTab, true);
				return true;
			}
			return false;
		};

		if (attemptCenter()) return;

		// Retry when layout might not be ready yet
		const timer = setTimeout(() => attemptCenter(), 100);
		return () => clearTimeout(timer);
	}, [activeTab, centerTab]);

	const handlePageSelected = useCallback(
		(e: { nativeEvent: { position: number } }) => {
			const position = e.nativeEvent.position;
			if (position >= 0 && position < tabs.length) {
				onTabChange(tabs[position].id);
			}
		},
		[onTabChange, tabs]
	);

	return (
		<View style={styles.container}>
			{/* Tab bar with VendorsProfile styles */}
			<View style={[styles.tabsStyle, tabsStyle, { position: "relative" }]}>
				<ScrollView
					ref={tabScrollRef}
					horizontal
					showsHorizontalScrollIndicator={false}
					contentContainerStyle={styles.tabScrollContent}
					onLayout={(e: LayoutChangeEvent) => {
						scrollViewWidth.current = e.nativeEvent.layout.width;
					}}>
					{tabs.map((tab, i) => {
						const isActive = i === activeTab;
						return (
							<Pressable
								key={tab.key}
								onLayout={(e) => {
									tabLayouts.current[i] = {
										x: e.nativeEvent.layout.x,
										width: e.nativeEvent.layout.width,
									};
								}}
								onPress={() => {
									onTabChange(tab.id);
									requestAnimationFrame(() => {
										pagerRef.current?.setPage(i);
									});
								}}
								style={[
									styles.tabStyle,
									tabStyle,
									{ marginRight: 16 },
									isActive && { borderBottomWidth: 1, borderBottomColor: "#fff" },
								]}>
								<Typography
									style={[styles.textStyle, textStyle, isActive && (styles.textActiveStyle as object), isActive && textActiveStyle]}
									numberOfLines={1}>
									{tab.label}
								</Typography>
							</Pressable>
						);
					})}
				</ScrollView>
				{shouldShowSearchIcon && onSearchPress && (
					<Pressable onPress={onSearchPress} style={[styles.searchIconContainer, searchIconContainer]}>
						<SearchIcon width={20} height={20} color={showSearch ? Colors.white.light : Colors.gray.medium} />
					</Pressable>
				)}
			</View>

			{/* PagerView for swipeable content - native paging handles nested ScrollViews well */}
			<PagerView
				ref={pagerRef}
				style={styles.pager}
				initialPage={activeTab}
				onPageSelected={handlePageSelected}
				scrollEnabled={true}
				overScrollMode="never">
				{tabs.map((tab) => (
					<View key={tab.key} style={styles.page} collapsable={false}>
						{renderScene(tab.id)}
					</View>
				))}
			</PagerView>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		width: "100%",
	},
	tabsStyle: {
		height: 40,
		fontFamily: "Nunito-SemiBold",
		backgroundColor: Colors.primary.main,
		columnGap: 16,
		// paddingRight: 56,
		marginBottom: 0,
	},
	tabScrollContent: {
		paddingLeft: 16,
		// paddingRight: 56,
		alignItems: "center",
	},
	tabStyle: {
		backgroundColor: Colors.primary.main,
		borderBottomColor: "#22242f",
		borderBottomWidth: 0.01,
		width: "auto",
		paddingHorizontal: 0,
		paddingVertical: 0,
		fontFamily: "Nunito-SemiBold",
	},
	textStyle: {
		color: "#787a84",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17,
		fontWeight: "400",
	},
	textActiveStyle: {
		color: "#ffffff",
		fontFamily: "Nunito-SemiBold",
		fontSize: 17,
		fontWeight: "700",
	},
	searchIconContainer: {
		position: "absolute" as const,
		right: 0,
		top: 0,
		width: 40,
		height: 40,
		justifyContent: "center" as const,
		alignItems: "center" as const,
		zIndex: 1000,
		backgroundColor: Colors.primary.main,
	},
	pager: {
		flex: 1,
	},
	page: {
		width: SCREEN_WIDTH,
		flex: 1,
		paddingLeft: 16,
	},
});
