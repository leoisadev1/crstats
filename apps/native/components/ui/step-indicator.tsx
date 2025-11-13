import { View } from "react-native";

interface StepIndicatorProps {
	totalSteps: number;
	currentStep: number;
}

export function StepIndicator({ totalSteps, currentStep }: StepIndicatorProps) {
	return (
		<View className="flex-row gap-2 justify-center mb-8">
			{Array.from({ length: totalSteps }).map((_, index) => {
				const isActive = index === currentStep;
				const isPassed = index < currentStep;
				const bgColor = isActive || isPassed ? "bg-primary" : "bg-muted";
				const width = isActive ? "w-8" : "w-2";

				return (
					<View
						key={index}
						className={`h-2 rounded-full ${width} ${bgColor}`}
					/>
				);
			})}
		</View>
	);
}
