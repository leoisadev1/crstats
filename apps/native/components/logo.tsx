import * as React from "react";
import { View, type ViewProps } from "react-native";

interface LogoProps extends ViewProps {
	width?: number;
	height?: number;
}

export function Logo({ width = 96, height = 96, style, ...props }: LogoProps) {
	const barWidth = width * 0.125; // 50/400 of the viewBox
	const gap = width * 0.075; // Space between bars

	return (
		<View
			style={[
				{
					width,
					height,
					flexDirection: "row",
					alignItems: "flex-end",
					justifyContent: "center",
					gap,
				},
				style,
			]}
			{...props}
		>
			{/* Bar 1 - shortest */}
			<View
				className="bg-primary rounded"
				style={{
					width: barWidth,
					height: height * 0.2,
				}}
			/>
			{/* Bar 2 */}
			<View
				className="bg-primary rounded"
				style={{
					width: barWidth,
					height: height * 0.35,
				}}
			/>
			{/* Bar 3 */}
			<View
				className="bg-primary rounded"
				style={{
					width: barWidth,
					height: height * 0.5,
				}}
			/>
			{/* Bar 4 - tallest */}
			<View
				className="bg-primary rounded"
				style={{
					width: barWidth,
					height: height * 0.7,
				}}
			/>
		</View>
	);
}
