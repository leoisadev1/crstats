// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Add workspace root to watchFolders
config.watchFolders = [path.resolve(__dirname, "../..")];

config.resolver.unstable_enablePackageExports = true;
config.resolver.resolveRequest = (context, moduleName, platform) => {
	if (moduleName === "tslib") {
		return {
			filePath: path.resolve(
				__dirname,
				"../../node_modules/tslib/tslib.es6.js",
			),
			type: "sourceFile",
		};
	}
	return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
