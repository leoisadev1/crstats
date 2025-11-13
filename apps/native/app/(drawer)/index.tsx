import { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@clerk/clerk-expo";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function Home() {
	const [playerTag, setPlayerTag] = useState<string | null>(null);
	const { isSignedIn } = useAuth();
	const router = useRouter();

	useEffect(() => {
		const loadPlayerTag = async () => {
			const tag = await AsyncStorage.getItem("playerTag");
			setPlayerTag(tag);
		};
		loadPlayerTag();
	}, []);

	return (
		<Container>
			<View className="flex-1 bg-background px-6">
				<View className="flex-1 items-center justify-center">
					<View className="items-center w-full max-w-md">
						<View className="w-24 h-24 items-center justify-center mb-6">
							<Logo width={96} height={96} />
						</View>
						<Text className="text-4xl font-bold text-foreground mb-4">
							Welcome! 👋
						</Text>

						{playerTag && (
							<View className="mb-6 p-4 bg-card rounded-xl border border-border w-full">
								<Text className="text-muted-foreground text-sm mb-1">
									Player Tag
								</Text>
								<Text className="text-foreground text-2xl font-bold">
									{playerTag}
								</Text>
							</View>
						)}

						<View className="w-full">
							{!isSignedIn ? (
								<Button onPress={() => router.push("/login")}>
									Sign In to Continue
								</Button>
							) : (
								<View className="items-center">
									<Text className="text-foreground text-lg mb-2">
										You're signed in! ✓
									</Text>
									<Text className="text-muted-foreground">
										Ready to track your stats
									</Text>
								</View>
							)}
						</View>
					</View>
				</View>
			</View>
		</Container>
	);
}
