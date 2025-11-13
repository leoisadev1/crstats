import * as React from "react";
import { TextInput, View, Text, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
	label?: string;
	error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
	const [isFocused, setIsFocused] = React.useState(false);

	return (
		<View className={className}>
			{label && (
				<Text className="text-sm font-medium text-foreground mb-2">
					{label}
				</Text>
			)}
			<TextInput
				className={`
					bg-card border rounded-xl px-4 py-4 text-foreground text-base
					${isFocused ? "border-primary" : "border-border"}
					${error ? "border-destructive" : ""}
				`}
				placeholderTextColor="#6b7280"
				onFocus={() => setIsFocused(true)}
				onBlur={() => setIsFocused(false)}
				{...props}
			/>
			{error && (
				<Text className="text-sm text-destructive mt-2">{error}</Text>
			)}
		</View>
	);
}
