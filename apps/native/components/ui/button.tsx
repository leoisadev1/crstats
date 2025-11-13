import { useState } from "react";
import { Pressable, Text, View, Animated, type PressableProps } from "react-native";

interface ButtonProps extends PressableProps {
	variant?: "primary" | "secondary" | "ghost";
	children: React.ReactNode;
}

export function Button({
	variant = "primary",
	children,
	disabled,
	className,
	...props
}: ButtonProps) {
	const [scaleAnim] = useState(new Animated.Value(1));

	const baseClasses = "px-6 py-4 rounded-xl items-center justify-center";

	const variantClasses = {
		primary: "bg-primary",
		secondary: "bg-secondary",
		ghost: "bg-transparent",
	};

	const textVariantClasses = {
		primary: "text-primary-foreground",
		secondary: "text-secondary-foreground",
		ghost: "text-foreground",
	};

	const handlePressIn = () => {
		Animated.spring(scaleAnim, {
			toValue: 0.95,
			useNativeDriver: true,
		}).start();
	};

	const handlePressOut = () => {
		Animated.spring(scaleAnim, {
			toValue: 1,
			friction: 3,
			tension: 40,
			useNativeDriver: true,
		}).start();
	};

	return (
		<View className={className}>
			<Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
				<Pressable
					className={`${baseClasses} ${variantClasses[variant]} ${disabled ? "opacity-50" : ""}`}
					disabled={disabled}
					onPressIn={handlePressIn}
					onPressOut={handlePressOut}
					{...props}
				>
					<Text
						className={`${textVariantClasses[variant]} font-semibold text-base`}
					>
						{children}
					</Text>
				</Pressable>
			</Animated.View>
		</View>
	);
}
