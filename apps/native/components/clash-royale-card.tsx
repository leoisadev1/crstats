import { View, Text, Image } from "react-native";

interface ClashRoyaleCardProps {
	card: {
		id: number;
		name: string;
		level?: number;
		maxLevel?: number;
		evolutionLevel?: number;
		count?: number;
		iconUrls?: {
			medium?: string;
			evolutionMedium?: string;
		};
	};
	showLevel?: boolean;
	size?: "small" | "medium" | "large";
	isEvoSlot?: boolean; // Only true for first 2 cards in deck
}

export function ClashRoyaleCard({
	card,
	showLevel = true,
	size = "medium",
	isEvoSlot = false,
}: ClashRoyaleCardProps) {
	// Determine if card is evolved - only show EVO badge if it's in an evo slot AND has evolution level
	const isEvolved = isEvoSlot && card.evolutionLevel && card.evolutionLevel > 0;

	// Use evolution image if evolved, otherwise use regular image
	const imageUrl =
		isEvolved && card.iconUrls?.evolutionMedium
			? card.iconUrls.evolutionMedium
			: card.iconUrls?.medium;

	// Fallback to RoyaleAPI CDN if no iconUrls
	const cardImageUrl =
		imageUrl ||
		`https://cdn.royaleapi.com/static/img/cards-150/${encodeURIComponent(
			card.name.toLowerCase().replace(/\s+/g, "-").replace(/\./g, "")
		)}.png`;

	// Size configurations
	const sizeConfig = {
		small: { width: 60, height: 72, textSize: "text-[9px]" },
		medium: { width: 80, height: 96, textSize: "text-xs" },
		large: { width: 100, height: 120, textSize: "text-sm" },
	}[size];

	return (
		<View className="items-center">
			<View
				className={`relative bg-card border-2 rounded-xl overflow-hidden ${
					isEvolved ? "border-yellow-500 shadow-lg shadow-yellow-500/50" : "border-border"
				}`}
				style={{
					width: sizeConfig.width,
					height: sizeConfig.height,
				}}
			>
				<Image
					source={{ uri: cardImageUrl }}
					style={{
						width: "100%",
						height: "100%",
					}}
					resizeMode="cover"
				/>

				{/* Evolution Badge */}
				{isEvolved && (
					<View className="absolute top-0 right-0 bg-yellow-500 px-1.5 py-0.5 rounded-bl-lg">
						<Text className="text-[8px] font-bold text-black">EVO</Text>
					</View>
				)}

				{/* Level Badge */}
				{showLevel && card.level && (
					<View className="absolute bottom-0 left-0 right-0 bg-black/80 py-0.5">
						<Text className="text-[10px] font-bold text-white text-center">
							Lv {card.level}
						</Text>
					</View>
				)}
			</View>

			{/* Card Name */}
			<Text
				className={`${sizeConfig.textSize} text-foreground text-center mt-1 max-w-[${sizeConfig.width}px]`}
				numberOfLines={2}
			>
				{card.name}
			</Text>
		</View>
	);
}
