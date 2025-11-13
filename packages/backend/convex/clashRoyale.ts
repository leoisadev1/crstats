import { action } from "./_generated/server";
import { v } from "convex/values";

export const verifyPlayerTag = action({
	args: { playerTag: v.string() },
	handler: async (ctx, { playerTag }) => {
		// Normalize player tag (add # if not present)
		let normalizedTag = playerTag.trim().toUpperCase();
		if (!normalizedTag.startsWith("#")) {
			normalizedTag = "#" + normalizedTag;
		}

		// Encode tag for URL
		const encodedTag = encodeURIComponent(normalizedTag);

		// Get API key from environment
		const apiKey = process.env.CLASH_ROYALE_API_KEY;
		if (!apiKey) {
			throw new Error("CLASH_ROYALE_API_KEY environment variable is not set");
		}

		// Call Clash Royale API
		const response = await fetch(
			`https://api.clashroyale.com/v1/players/${encodedTag}`,
			{
				headers: {
					Authorization: `Bearer ${apiKey}`,
				},
			}
		);

		if (!response.ok) {
			if (response.status === 404) {
				throw new Error("Player tag not found. Please check and try again.");
			} else {
				const errorText = await response.text();
				console.error("Clash Royale API error:", errorText);
				throw new Error("Failed to verify player tag. Please try again.");
			}
		}

		const data = await response.json();
		return data;
	},
});
