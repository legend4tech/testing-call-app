import Clock from "@/assets/svgs/clockLight.svg";
import Typography from "@/components/formatting/Typography";
import ControlledTimePicker from "@/components/screen-components/ControlledTimePicker";
import AppModal from "@/components/modals/AppModal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { useGetCallSettings, useUpdateCallSettings, CallScheduleSlot } from "@/hooks/call/useCallSettings";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import Collapsible from "react-native-collapsible";
import AppButton from "@/components/buttons/AppButton";

interface DayTimeSlot {
	startTime: Date;
	endTime: Date;
}

interface DayData {
	id: number;
	day: string;
	dayOfWeek: string;
	slots: DayTimeSlot[];
}

const daysData: DayData[] = [
	{ id: 1, day: "Monday", dayOfWeek: "Monday", slots: [] },
	{ id: 2, day: "Tuesday", dayOfWeek: "Tuesday", slots: [] },
	{ id: 3, day: "Wednesday", dayOfWeek: "Wednesday", slots: [] },
	{ id: 4, day: "Thursday", dayOfWeek: "Thursday", slots: [] },
	{ id: 5, day: "Friday", dayOfWeek: "Friday", slots: [] },
	{ id: 6, day: "Saturday", dayOfWeek: "Saturday", slots: [] },
	{ id: 7, day: "Sunday", dayOfWeek: "Sunday", slots: [] },
];

// Helper function to convert HH:MM string to Date
const timeStringToDate = (timeString: string): Date => {
	const [hours, minutes] = timeString.split(":").map(Number);
	const date = new Date();
	date.setHours(hours, minutes, 0, 0);
	return date;
};

// Helper function to convert Date to HH:MM string
const dateToTimeString = (date: Date): string => {
	const hours = date.getHours().toString().padStart(2, "0");
	const minutes = date.getMinutes().toString().padStart(2, "0");
	return `${hours}:${minutes}`;
};

// Helper function to get default time (9:00 AM)
const getDefaultTime = (isStart: boolean): Date => {
	const date = new Date();
	date.setHours(isStart ? 9 : 17, 0, 0, 0);
	return date;
};

const AvailableSettings = () => {
	const { data: callSettings, isLoading } = useGetCallSettings();
	const { updateCallSettings, isUpdatingSettings } = useUpdateCallSettings(() => {
		setHasUnsavedChanges(false);
		setShowConfirmModal(false);
		router.back();
	});

	const [showConfirmModal, setShowConfirmModal] = useState(false);
	const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
	const [days, setDays] = useState<DayData[]>(daysData);

	// console.log("callSettings", JSON.stringify(callSettings, null, 2));

	// Map call settings data to days when it loads
	useEffect(() => {
		if (callSettings) {
			// Map schedule slots to days
			if (callSettings.schedule_slots && callSettings.schedule_slots.length > 0) {
				const updatedDays = daysData.map((day) => {
					const daySlots = callSettings.schedule_slots?.filter((slot) => slot.day_of_week === day.dayOfWeek) || [];

					const slots: DayTimeSlot[] = daySlots.map((slot) => ({
						startTime: timeStringToDate(slot.start_time),
						endTime: timeStringToDate(slot.end_time),
					}));

					return { ...day, slots };
				});

				setDays(updatedDays);
			} else {
				// No slots configured, all days closed by default
				const defaultDays = daysData.map((day) => ({
					...day,
					slots: [],
				}));
				setDays(defaultDays);
			}
		} else if (!isLoading && !callSettings) {
			// No call settings configured, initialize with empty slots
			const defaultDays = daysData.map((day) => ({
				...day,
				slots: [],
			}));
			setDays(defaultDays);
		}
	}, [callSettings, isLoading]);

	const updateDaySlot = (dayId: number, slotIndex: number, field: "startTime" | "endTime", value: Date) => {
		setDays((prevDays) => {
			const updatedDays = prevDays.map((day) => {
				if (day.id === dayId) {
					const updatedSlots = [...day.slots];
					if (!updatedSlots[slotIndex]) {
						updatedSlots[slotIndex] = {
							startTime: getDefaultTime(true),
							endTime: getDefaultTime(false),
						};
					}
					updatedSlots[slotIndex] = {
						...updatedSlots[slotIndex],
						[field]: value,
					};
					return { ...day, slots: updatedSlots };
				}
				return day;
			});
			return updatedDays;
		});
		setHasUnsavedChanges(true);
	};

	const toggleDay = (id: number) => {
		setDays((prevDays) => {
			const updatedDays = prevDays.map((day) => {
				if (day.id === id) {
					if (day.slots.length === 0) {
						// Opening day - add default slot
						return {
							...day,
							slots: [{ startTime: getDefaultTime(true), endTime: getDefaultTime(false) }],
						};
					} else {
						// Closing day - remove all slots
						return { ...day, slots: [] };
					}
				}
				return day;
			});
			return updatedDays;
		});
		setHasUnsavedChanges(true);
	};

	const showExtraTime = (dayId: number) => {
		setDays((prevDays) => {
			const updatedDays = prevDays.map((day) => {
				if (day.id === dayId) {
					if (day.slots.length >= 2) {
						// Remove second slot
						return { ...day, slots: [day.slots[0]] };
					} else if (day.slots.length === 1) {
						// Add second slot
						return {
							...day,
							slots: [...day.slots, { startTime: getDefaultTime(true), endTime: getDefaultTime(false) }],
						};
					}
				}
				return day;
			});
			return updatedDays;
		});
		setHasUnsavedChanges(true);
	};

	const handleBack = () => {
		if (hasUnsavedChanges) {
			setShowConfirmModal(true);
		} else {
			router.back();
		}
	};

	const handleSave = () => {
		// Build schedule slots from days
		const scheduleSlots: Omit<CallScheduleSlot, "id">[] = [];
		days.forEach((day) => {
			day.slots.forEach((slot) => {
				scheduleSlots.push({
					day_of_week: day.dayOfWeek,
					start_time: dateToTimeString(slot.startTime),
					end_time: dateToTimeString(slot.endTime),
				});
			});
		});

		updateCallSettings({
			schedule_slots: scheduleSlots,
		});
	};

	const handleCancel = () => {
		setShowConfirmModal(false);
		router.back();
	};

	if (isLoading) {
		return (
			<Wrapper>
				<TopHeader otherStyle={{ paddingHorizontal: 0 }} title="Available call time" />
				<View className="flex-1 items-center justify-center">
					<ActivityIndicator size="large" color={Colors.white.main} />
					<Typography color={Colors.white.dark} size={16} style={{ marginTop: 10 }}>
						Loading call settings...
					</Typography>
				</View>
			</Wrapper>
		);
	}

	const getDayStatus = (day: DayData): string => {
		if (day.slots.length === 0) return "Closed";
		if (day.slots.length === 1) {
			const slot = day.slots[0];
			return `${dateToTimeString(slot.startTime)} - ${dateToTimeString(slot.endTime)}`;
		}
		// Multiple slots
		const times = day.slots.map((slot) => `${dateToTimeString(slot.startTime)} - ${dateToTimeString(slot.endTime)}`).join(", ");
		return times;
	};

	return (
		<Wrapper>
			<TopHeader otherStyle={{ paddingHorizontal: 0 }} title="Available call time" routeTo={handleBack} />
			<Typography color={Colors.white.dark} size={16} style={{ marginTop: 18 }}>
				When would you like to receive calls?
			</Typography>

			<ScrollView className="mt-6" contentContainerStyle={{ flexGrow: 1, paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
				{days.map((day) => {
					const isOpen = Boolean(day.slots && day.slots.length > 0);
					const hasSecondSlot = day.slots.length >= 2;

					return (
						<View key={day.id} style={styles.dayContainer}>
							{/* Header with Switch */}
							<View style={styles.header}>
								<View>
									<Typography color={Colors.white.main} weight="600" style={styles.dayTitle}>
										{day.day}
									</Typography>
									{!isOpen && (
										<Typography size={16} color={Colors.white.dark} style={styles.dayTitle}>
											Closed
										</Typography>
									)}
									{isOpen && (
										<Typography size={14} color={Colors.white.dark} style={{ marginTop: 2 }}>
											{getDayStatus(day)}
										</Typography>
									)}
								</View>
								<ToggleSwitch value={isOpen} onValueChange={() => toggleDay(day.id)} />
							</View>

							<Collapsible collapsed={!isOpen} align="top">
								{day.slots.map((slot, slotIndex) => (
									<View key={slotIndex} className="flex-row mt-3 gap-x-4">
										<View className="flex-1">
											<Typography style={{ marginBottom: 5 }} weight="600" size={15}>
												Start time
											</Typography>
											<View className="bg-[#141414] flex-row gap-x-5 items-center justify-between rounded-full p-4">
												<ControlledTimePicker value={slot.startTime} onChange={(date) => updateDaySlot(day.id, slotIndex, "startTime", date)} />
												<Clock className="mr-3" />
											</View>
										</View>
										<View className="flex-1">
											<Typography style={{ marginBottom: 5 }} weight="600" size={15}>
												Stop time
											</Typography>
											<View className="bg-[#141414] flex-row gap-x-5 justify-between items-center rounded-full p-4">
												<ControlledTimePicker value={slot.endTime} onChange={(date) => updateDaySlot(day.id, slotIndex, "endTime", date)} />
												<Clock className="mr-3" />
											</View>
										</View>
									</View>
								))}

								{isOpen && (
									<TouchableOpacity onPress={() => showExtraTime(day.id)} style={{ marginTop: 12 }}>
										<Typography color={hasSecondSlot ? "#B42318" : "#006C60"} weight="600" size={15}>
											{hasSecondSlot ? "- Remove second time" : "+ Add another set of time"}
										</Typography>
									</TouchableOpacity>
								)}
							</Collapsible>
						</View>
					);
				})}
			</ScrollView>

			<AppButton title="Save" handlePress={handleSave} style={{ marginHorizontal: 16, marginBottom: 16 }} />

			{/* Confirmation Modal */}
			<AppModal
				visible={showConfirmModal}
				onClose={handleCancel}
				title="Save Changes?"
				onAction={handleSave}
				isLoading={isUpdatingSettings}
				rightTitle="Save"
				leftTitle="Discard"
				rightButtonVariant="primary"
				leftButtonVariant="secondary">
				<Typography color={Colors.white.dark} size={16} style={{ marginBottom: 10 }}>
					You have unsaved changes. Do you want to save them before leaving?
				</Typography>
			</AppModal>
		</Wrapper>
	);
};

export default AvailableSettings;

const styles = StyleSheet.create({
	container: { padding: 16 },
	dayContainer: {
		marginBottom: 10,
		borderRadius: 8,
		padding: 8,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	dayTitle: {
		fontSize: 16,
		fontWeight: "bold",
	},
	content: {
		marginTop: 5,
		padding: 10,
		borderRadius: 6,
	},
});
