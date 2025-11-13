export default {
	providers: [
		{
			// For local dev, use hardcoded value. For production, this will be set automatically
			domain: "http://127.0.0.1:3213",
			applicationID: "convex",
		},
	],
};
