/**
 * Transforms call log items to formats used by CallHistory, OrderHistory, and CallSummary.
 */

export interface CallLogItem {
	id: number;
	participant_id: string;
	participant_name: string;
	participant_full_name: string;
	participant_image_url: string;
	call_type: "incoming" | "outgoing";
	call_duration: number | null;
	call_status: "answered" | "timeout" | "missed";
	channel_id: string;
	timestamp: number;
	created_at: number;
}

export interface CallHistoryEntry {
	id: number;
	type: "voice";
	incoming: boolean;
	status: string;
	time: string;
	duration: string;
	max?: string;
}

export interface CallHistoryGroup {
	date: string;
	values: CallHistoryEntry[];
}

const formatDate = (ts: number) => {
	const d = new Date(ts);
	const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

const formatTime = (ts: number) => {
	const d = new Date(ts);
	return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
};

const formatDuration = (seconds: number | null) => {
	if (seconds == null || seconds <= 0) return "";
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
};

const mapCallStatus = (status: string) => {
	switch (status) {
		case "answered":
			return "Answered";
		case "missed":
			return "Missed";
		case "timeout":
			return "Not answered";
		default:
			return status;
	}
};

/**
 * Transform call log items to CallHistory format (grouped by date).
 */
export function transformCallLogsToCallHistory(items: CallLogItem[]): CallHistoryGroup[] {
	const byDate = new Map<string, CallHistoryEntry[]>();

	for (const item of items) {
		const date = formatDate(item.timestamp);
		const entry: CallHistoryEntry = {
			id: item.id,
			type: "voice",
			incoming: item.call_type === "incoming",
			status: mapCallStatus(item.call_status),
			time: formatTime(item.timestamp),
			duration: formatDuration(item.call_duration),
		};
		if (!byDate.has(date)) byDate.set(date, []);
		byDate.get(date)!.push(entry);
	}

	return Array.from(byDate.entries())
		.map(([date, values]) => ({ date, values }))
		.sort((a, b) => {
			const da = new Date(a.date);
			const db = new Date(b.date);
			return db.getTime() - da.getTime();
		});
}

/**
 * Build callDetails for CallSummary from a single call log item.
 */
export function buildCallDetailsForSummary(
	call: CallLogItem,
	participantName: string,
	participantImage: string | { uri: string }
) {
	const startDate = new Date(call.timestamp);
	const durationSec = call.call_duration ?? 0;
	const endDate = new Date(call.timestamp + durationSec * 1000);

	const formatDateTime = (d: Date) =>
		`${formatDate(d.getTime())} • ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;

	let durationStr = "";
	if (durationSec >= 60) {
		const m = Math.floor(durationSec / 60);
		const s = durationSec % 60;
		durationStr = s > 0 ? `${m}m ${s}s` : `${m}m`;
	} else {
		durationStr = `${durationSec}s`;
	}

	const imageSource =
		typeof participantImage === "string" && (participantImage.startsWith("http") || participantImage.startsWith("https"))
			? { uri: participantImage }
			: participantImage;

	return {
		startTime: formatDateTime(startDate),
		stopTime: formatDateTime(endDate),
		duration: durationStr || "0s",
		callType: call.call_type === "incoming" ? "Incoming" : "Outgoing",
		participants: [{ name: participantName, image: imageSource }],
		callLogItem: call,
	};
}
