import { useState, useRef, useEffect } from "react";
import { View, Text, Animated, Dimensions, Image, Easing, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StepIndicator } from "@/components/ui/step-indicator";
import { Logo } from "@/components/logo";
import { useSSO } from "@clerk/clerk-expo";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useAction } from "convex/react";
import { api } from "@crstats/backend/convex/_generated/api";
import { ClashRoyaleCard } from "@/components/clash-royale-card";

// Warm up the browser for Android for better UX
WebBrowser.maybeCompleteAuthSession();

const STEPS = [
	{
		id: "welcome",
		title: "Welcome to CR Stats! 🎮",
		description: "Track your Clash Royale stats and climb the ranks",
	},
	{
		id: "player-tag",
		title: "What's your Player Tag?",
		description: "Enter your Clash Royale player tag to link your account",
	},
	{
		id: "verify-player",
		title: "Is this your account?",
		description: "Verify this is your Clash Royale profile",
	},
	{
		id: "login",
		title: "Sign in to continue",
		description: "Sign in with Google to save your progress and access your stats across devices",
	},
];

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function Onboarding() {
	const [currentStep, setCurrentStep] = useState(0);
	const [playerTag, setPlayerTag] = useState("");
	const [playerData, setPlayerData] = useState<any>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const router = useRouter();
	const slideAnim = useRef(new Animated.Value(0)).current;
	const navigationId = useRef(0);
	const transition = useRef<"sliding" | "saving" | null>(null);
	const verifyPlayer = useAction(api.clashRoyale.verifyPlayerTag);
	const { startSSOFlow } = useSSO();

	const animateToNextStep = (nextStep: number) => {
		const slideId = ++navigationId.current;
		transition.current = "sliding";
		// Slide current content to the left
		Animated.timing(slideAnim, {
			toValue: -SCREEN_WIDTH,
			duration: 300,
			easing: Easing.in(Easing.ease),
			useNativeDriver: true,
		}).start(({ finished }) => {
			if (slideId !== navigationId.current) return;
			if (!finished) {
				transition.current = null;
				return;
			}
			setCurrentStep(nextStep);
			// Reset position to right side (off-screen)
			slideAnim.setValue(SCREEN_WIDTH);
			// Slide in from right with smooth easing
			Animated.timing(slideAnim, {
				toValue: 0,
				duration: 400,
				easing: Easing.out(Easing.cubic),
				useNativeDriver: true,
			}).start(() => {
				if (slideId === navigationId.current) transition.current = null;
			});
		});
	};

	const handleNext = async () => {
		if (transition.current || loading) return;
		const step = STEPS[currentStep];

		// Validate and verify player tag if on that step
		if (step.id === "player-tag") {
			if (!playerTag.trim()) {
				setError("Player tag is required");
				return;
			}

			// Ignore completions after Back or a newer submission.
			const requestId = ++navigationId.current;
			setLoading(true);
			setError("");
			try {
				// Call backend Convex action
				const data = await verifyPlayer({ playerTag: playerTag.trim() });
				if (requestId !== navigationId.current) return;

				// Normalize player tag (add # if not present)
				let normalizedTag = playerTag.trim().toUpperCase();
				if (!normalizedTag.startsWith("#")) {
					normalizedTag = "#" + normalizedTag;
				}

				setPlayerData({ ...data, tag: normalizedTag });
				setError("");
				setLoading(false);
			} catch (err) {
				if (requestId !== navigationId.current) return;
				console.error("Player verification error:", err);
				setError(err instanceof Error ? err.message : "Failed to verify player tag. Please try again.");
				setLoading(false);
				return;
			}
		}

		// Home should only see a tag after the user confirms the displayed account.
		if (step.id === "verify-player") {
			if (!playerData) return;
			transition.current = "saving";
			setLoading(true);
			setError("");
			try {
				await AsyncStorage.setItem("playerTag", playerData.tag);
			} catch {
				setError("Could not save your player tag. Please try again.");
				return;
			} finally {
				transition.current = null;
				setLoading(false);
			}
		}

		// If not on last step, animate to next
		if (currentStep < STEPS.length - 1) {
			animateToNextStep(currentStep + 1);
			return;
		}
	};

	const handleGoogleSignIn = async () => {
		if (transition.current) return;
		setLoading(true);
		setError("");
		try {
			console.log("Starting Google sign in...");

			const { createdSessionId, setActive } = await startSSOFlow({
				strategy: "oauth_google",
				redirectUrl: AuthSession.makeRedirectUri(),
			});

			console.log("SSO flow result:", { createdSessionId });

			if (createdSessionId) {
				await setActive!({
					session: createdSessionId,
				});
				console.log("Session activated, navigating to main app");
				router.replace("/(drawer)");
			} else {
				setError("Sign in was not completed. Please try again.");
			}
		} catch (error) {
			console.error("Google sign in error:", error);
			setError(error instanceof Error ? error.message : "Failed to sign in with Google");
		} finally {
			setLoading(false);
		}
	};

	const handleNotYou = () => {
		// Clear player data and go back to player tag input
		setPlayerData(null);
		setPlayerTag("");
		setError("");
		animateToNextStep(1); // Go back to player-tag step (index 1)
	};

	const handleBack = () => {
		if (transition.current === "saving") return;
		if (currentStep > 0) {
			if (STEPS[currentStep].id === "player-tag") {
				setLoading(false);
			}

			// Clear error when going back
			setError("");

			// If going back from verify-player, clear player data
			if (STEPS[currentStep].id === "verify-player") {
				setPlayerData(null);
			}

			animateToNextStep(currentStep - 1);
		}
	};

	const step = STEPS[currentStep];

	return (
		<Container>
			<View className="flex-1 bg-background relative">
				{/* Header: Step Indicator with Back Button */}
				<View className="pt-6 sm:pt-8 px-4 sm:px-6 mb-4 relative">
					{/* Back Button - Absolutely positioned on left, aligned with step indicator */}
					{currentStep > 0 && (
						<TouchableOpacity
							onPress={handleBack}
							className="absolute left-4 sm:left-6 top-0 flex-row items-center z-10"
							activeOpacity={0.7}
							style={{ height: '100%', justifyContent: 'center' }}
						>
							<Text className="text-xl text-primary">←</Text>
						</TouchableOpacity>
					)}

					{/* Step Indicator - Always centered */}
					<StepIndicator totalSteps={STEPS.length} currentStep={currentStep} />
				</View>

				{/* Animated Content */}
				<ScrollView
					className="flex-1"
					contentContainerStyle={{
						paddingBottom: 100,
						alignItems: 'center'
					}}
					showsVerticalScrollIndicator={false}
				>
					<Animated.View
						style={{
							width: "100%",
							maxWidth: 448, // max-w-md = 28rem = 448px
							transform: [{ translateX: slideAnim }],
						}}
						className="px-6 sm:px-6"
					>
						<View className="items-center w-full">
							{/* Logo - Always show for consistency */}
							<View className="w-24 h-24 sm:w-32 sm:h-32 items-center justify-center mb-6 sm:mb-8">
								<Logo width={128} height={128} />
							</View>

							{/* Title - Same spacing on all pages */}
							<Text className="text-2xl sm:text-3xl font-bold text-foreground text-center mb-2 sm:mb-3 px-2">
								{step.title}
							</Text>

							{/* Description - Same spacing on all pages */}
							<Text className="text-base sm:text-lg text-muted-foreground text-center mb-8 sm:mb-10 px-2 sm:px-4">
								{step.description}
							</Text>

							{/* Player Tag Input */}
							{step.id === "player-tag" && (
								<View className="w-full mb-8 px-4 sm:px-0">
									<Input
										label="Player Tag"
										value={playerTag}
										onChangeText={(text) => {
											setPlayerTag(text);
											setError("");
										}}
										placeholder="#YourTag"
										autoCapitalize="characters"
										error={error}
									/>
								</View>
							)}

							{/* Player Verification Display */}
							{step.id === "verify-player" && playerData && (
								<View className="w-full px-4 sm:px-0">
									{/* Player Info Card */}
									<View className="bg-card border border-border rounded-2xl overflow-hidden mx-4 sm:mx-0">
										{/* Player Name & Tag */}
										<View className="items-center px-3 pt-2.5 pb-1.5 bg-primary/5">
											<Text className="text-lg font-bold text-foreground mb-0.5 text-center">
												{playerData.name}
											</Text>
											<Text className="text-xs text-muted-foreground mb-0.5">
												{playerData.tag}
											</Text>
											{playerData.clan && (
												<Text className="text-[10px] text-muted-foreground">
													{playerData.clan.name}
												</Text>
											)}
											{playerData.arena && (
												<Text className="text-[10px] text-primary mt-0.5 font-semibold">
													{playerData.arena.name}
												</Text>
											)}
										</View>

										{/* Main Stats Grid - 2x3 */}
										<View className="py-1.5 px-2 border-t border-border">
											{/* First Row */}
											<View className="flex-row justify-around mb-1.5">
												<View className="items-center flex-1">
													<Text className="text-base font-bold text-foreground mb-0.5">
														{playerData.trophies?.toLocaleString() || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														Trophies
													</Text>
												</View>
												<View className="items-center flex-1 border-l border-r border-border">
													<Text className="text-base font-bold text-foreground mb-0.5">
														{playerData.bestTrophies?.toLocaleString() || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														Best
													</Text>
												</View>
												<View className="items-center flex-1">
													<Text className="text-base font-bold text-foreground mb-0.5">
														{playerData.expLevel || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														Level
													</Text>
												</View>
											</View>

											{/* Second Row */}
											<View className="flex-row justify-around pt-1.5 border-t border-border">
												<View className="items-center flex-1">
													<Text className="text-sm font-bold text-green-500 mb-0.5">
														{playerData.wins?.toLocaleString() || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														Wins
													</Text>
												</View>
												<View className="items-center flex-1 border-l border-r border-border">
													<Text className="text-sm font-bold text-red-500 mb-0.5">
														{playerData.losses?.toLocaleString() || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														Losses
													</Text>
												</View>
												<View className="items-center flex-1">
													<Text className="text-sm font-bold text-primary mb-0.5">
														{playerData.threeCrownWins?.toLocaleString() || 0}
													</Text>
													<Text className="text-[9px] text-muted-foreground uppercase">
														3 Crown
													</Text>
												</View>
											</View>
										</View>

										{/* Current Deck - 4x2 Grid */}
										{playerData.currentDeck && playerData.currentDeck.length === 8 && (
											<View className="px-3 pt-2 pb-3">
												<Text className="text-xs font-bold text-foreground mb-1.5 text-center uppercase tracking-wide">
													Current Battle Deck
												</Text>
												{/* First row - 4 cards (first 2 are evo slots) */}
												<View className="flex-row justify-center gap-2 mb-1.5">
													{playerData.currentDeck.slice(0, 4).map((card: any, index: number) => (
														<ClashRoyaleCard
															key={card.id || index}
															card={card}
															showLevel={true}
															size="small"
															isEvoSlot={index < 2}
														/>
													))}
												</View>
												{/* Second row - 4 cards */}
												<View className="flex-row justify-center gap-2">
													{playerData.currentDeck.slice(4, 8).map((card: any, index: number) => (
														<ClashRoyaleCard
															key={card.id || (index + 4)}
															card={card}
															showLevel={true}
															size="small"
															isEvoSlot={false}
														/>
													))}
												</View>
											</View>
										)}
									</View>
								</View>
							)}

							{/* Error Display */}
							{error && (step.id === "login" || step.id === "verify-player") && (
								<View className="w-full mb-4">
									<Text className="text-destructive text-center">{error}</Text>
								</View>
							)}
						</View>
					</Animated.View>
				</ScrollView>

				{/* Buttons at bottom - Fixed position */}
				<View
					className="absolute bottom-0 left-0 right-0 bg-background"
					style={{
						paddingBottom: 24,
						paddingTop: 16,
						paddingHorizontal: 16,
						shadowColor: "#000",
						shadowOffset: { width: 0, height: -4 },
						shadowOpacity: 0.1,
						shadowRadius: 8,
						elevation: 8,
					}}
				>
					<View className="w-full max-w-md mx-auto">
						<Button
							onPress={step.id === "login" ? handleGoogleSignIn : handleNext}
							disabled={loading}
							className="w-full"
						>
							{loading
								? (step.id === "player-tag" ? "Verifying..." : step.id === "verify-player" ? "Saving..." : "Signing in...")
								: (step.id === "login" ? "Sign in with Google" : "Continue")
							}
						</Button>
					</View>
				</View>
			</View>
		</Container>
	);
}
