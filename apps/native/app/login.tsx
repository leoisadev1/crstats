import { useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isSignUp, setIsSignUp] = useState(false);
	const [loading, setLoading] = useState(false);
	const router = useRouter();

	const handleAuth = async () => {
		if (!email.trim() || !password.trim()) {
			Alert.alert("Error", "Please fill in all fields");
			return;
		}

		setLoading(true);
		try {
			if (isSignUp) {
				await authClient.signUp.email({
					email: email.trim(),
					password,
					name: email.split("@")[0],
				});
				Alert.alert("Success", "Account created! Please sign in.");
				setIsSignUp(false);
			} else {
				await authClient.signIn.email({
					email: email.trim(),
					password,
				});
				router.replace("/(drawer)");
			}
		} catch (error) {
			Alert.alert(
				"Error",
				error instanceof Error ? error.message : "Authentication failed",
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Container>
			<View className="flex-1 bg-background px-6">
				<View className="flex-1 items-center justify-center">
					<View className="w-full max-w-md">
						{/* Header */}
						<View className="items-center mb-8">
							<View className="w-20 h-20 items-center justify-center mb-4">
								<Logo width={80} height={80} />
							</View>
							<Text className="text-3xl font-bold text-foreground mb-2">
								{isSignUp ? "Create Account" : "Welcome Back"}
							</Text>
							<Text className="text-lg text-muted-foreground">
								{isSignUp ? "Sign up to continue" : "Sign in to access your stats"}
							</Text>
						</View>

						{/* Form */}
						<View>
							<View className="mb-4">
								<Text className="text-sm font-medium text-foreground mb-2">
									Email
								</Text>
								<View className="bg-card border border-border rounded-xl p-4">
									<TextInput
										value={email}
										onChangeText={setEmail}
										placeholder="you@example.com"
										placeholderTextColor="#6b7280"
										className="text-foreground text-base"
										autoCapitalize="none"
										keyboardType="email-address"
									/>
								</View>
							</View>

							<View className="mb-6">
								<Text className="text-sm font-medium text-foreground mb-2">
									Password
								</Text>
								<View className="bg-card border border-border rounded-xl p-4">
									<TextInput
										value={password}
										onChangeText={setPassword}
										placeholder="••••••••"
										placeholderTextColor="#6b7280"
										className="text-foreground text-base"
										secureTextEntry
									/>
								</View>
							</View>
						</View>

						{/* Buttons */}
						<View>
							<Button
								onPress={handleAuth}
								disabled={loading}
								className="w-full mb-3"
							>
								{loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
							</Button>

							<Button
								variant="ghost"
								onPress={() => setIsSignUp(!isSignUp)}
								className="w-full"
							>
								{isSignUp
									? "Already have an account? Sign In"
									: "Don't have an account? Sign Up"}
							</Button>
						</View>
					</View>
				</View>
			</View>
		</Container>
	);
}
