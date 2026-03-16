import { Colors } from "@/constants/Colors";
import { Link } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { ComponentProps } from "react";
import { Platform } from "react-native";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function ExternalLink({ href, ...rest }: Props) {
	return (
		<Link
			target="_blank"
			{...rest}
			href={href as any}
			onPress={async (event) => {
				if (Platform.OS !== "web") {
					event.preventDefault();

					await openBrowserAsync(href, {
						toolbarColor: Colors.black.dark,
						controlsColor: Colors.white.light,
						dismissButtonStyle: "close",
						secondaryToolbarColor: "#3700B3", // Android only
						enableBarCollapsing: true,
					});
				}
			}}
		/>
	);
}
