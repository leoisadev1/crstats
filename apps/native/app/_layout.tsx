import { ConvexReactClient } from "convex/react";
import { ConvexProvider } from "convex/react";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@/lib/clerk-token-cache";
import { Stack, useRouter, useSegments } from "expo-router";
import {
	DarkTheme,
	DefaultTheme,
	type Theme,
	ThemeProvider,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { NAV_THEME } from "@/lib/constants";
import React, { useRef, useEffect, useState } from "react";
import { useColorScheme } from "@/lib/use-color-scheme";
import { Platform } from "react-native";
import { setAndroidNavigationBar } from "@/lib/android-navigation-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LIGHT_THEME: Theme = {
	...DefaultTheme,
	colors: NAV_THEME.light,
};
const DARK_THEME: Theme = {
	...DarkTheme,
	colors: NAV_THEME.dark,
};

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
	unsavedChangesWarning: false,
});

function NavigationGuard({ children }: { children: React.ReactNode }) {
	const router = useRouter();
	const segments = useSegments();
	const { isSignedIn, isLoaded } = useAuth();
	const [isChecking, setIsChecking] = useState(true);

	useEffect(() => {
		const checkAuth = async () => {
			// Wait for auth to load
			if (!isLoaded) {
				return;
			}

			const inOnboarding = segments[0] === "onboarding";
			const inMainApp = segments[0] === "(drawer)";

			// If authenticated, always go to main app
			if (isSignedIn) {
				if (!inMainApp) {
					router.replace("/(drawer)");
				}
			} else {
				// Not authenticated - always show onboarding
				if (!inOnboarding) {
					router.replace("/onboarding");
				}
			}

			setIsChecking(false);
		};

		checkAuth();
	}, [isLoaded, isSignedIn, segments]);

	if (isChecking || !isLoaded) {
		return null;
	}

	return <>{children}</>;
}

export default function RootLayout() {
	const hasMounted = useRef(false);
	const { colorScheme, isDarkColorScheme } = useColorScheme();
	const [isColorSchemeLoaded, setIsColorSchemeLoaded] = React.useState(false);

	useIsomorphicLayoutEffect(() => {
		if (hasMounted.current) {
			return;
		}

		if (Platform.OS === "web") {
			document.documentElement.classList.add("bg-background");
			// Apply dark class based on color scheme
			if (isDarkColorScheme) {
				document.documentElement.classList.add("dark");
			} else {
				document.documentElement.classList.remove("dark");
			}
		}
		setAndroidNavigationBar(colorScheme);
		setIsColorSchemeLoaded(true);
		hasMounted.current = true;
	}, [isDarkColorScheme]);

	if (!isColorSchemeLoaded) {
		return null;
	}

	const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

	if (!publishableKey) {
		throw new Error(
			'Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env'
		)
	}

	return (
		<ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
			<ConvexProvider client={convex}>
				<ThemeProvider value={isDarkColorScheme ? DARK_THEME : LIGHT_THEME}>
					<StatusBar style={isDarkColorScheme ? "light" : "dark"} />
					<GestureHandlerRootView style={{ flex: 1 }}>
						<NavigationGuard>
							<Stack>
								<Stack.Screen
									name="onboarding"
									options={{ headerShown: false, animation: "fade" }}
								/>
								<Stack.Screen
									name="login"
									options={{ headerShown: false, presentation: "modal" }}
								/>
								<Stack.Screen name="(drawer)" options={{ headerShown: false }} />
								<Stack.Screen
									name="modal"
									options={{ title: "Modal", presentation: "modal" }}
								/>
							</Stack>
						</NavigationGuard>
					</GestureHandlerRootView>
				</ThemeProvider>
			</ConvexProvider>
		</ClerkProvider>
	);
}

const useIsomorphicLayoutEffect =
	Platform.OS === "web" && typeof window === "undefined"
		? React.useEffect
		: React.useLayoutEffect;
