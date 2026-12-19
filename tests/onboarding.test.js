import { beforeEach, expect, mock, test } from "bun:test";

// Drive the screen's actual event handlers without a device. Keep animation
// callbacks pending so Back can interrupt a slide before the step changes.
const hooks = [];
let cursor, controls, slides, saved, verify, persist;
function useState(value) {
	const slot = cursor++;
	if (!(slot in hooks)) hooks[slot] = value;
	return [hooks[slot], next => { hooks[slot] = next; }];
}
mock.module("react", () => ({ useState, useRef: current => useState({ current })[0] }));
function jsx(type, props) {
	controls.set(type, props);
	return { type, props };
}
for (const name of ["react/jsx-runtime", "react/jsx-dev-runtime"]) {
	mock.module(name, () => ({ jsx, jsxs: jsx, jsxDEV: jsx }));
}
mock.module("react-native", () => ({
	View: "View", Text: "Text", TouchableOpacity: "Back", ScrollView: "Scroll",
	Dimensions: { get: () => ({ width: 400 }) }, Easing: { in() {}, out() {} },
	Animated: {
		View: "AnimatedView", Value: class { setValue() {} },
		timing: () => ({ start: callback => slides.push(callback) }),
	},
}));
for (const [path, name] of Object.entries({
	container: "Container", "ui/button": "Button", "ui/input": "Input", "ui/step-indicator": "StepIndicator",
	logo: "Logo", "clash-royale-card": "ClashRoyaleCard",
})) mock.module("@/components/" + path, () => ({ [name]: name }));
mock.module("expo-router", () => ({ useRouter: () => ({}) }));
mock.module("expo-web-browser", () => ({ maybeCompleteAuthSession() {} }));
mock.module("expo-auth-session", () => ({}));
mock.module("@clerk/clerk-expo", () => ({ useSSO: () => ({}) }));
mock.module("@crstats/backend/convex/_generated/api", () => ({ api: { clashRoyale: {} } }));
mock.module("convex/react", () => ({ useAction: () => verify }));
mock.module("@react-native-async-storage/async-storage", () => ({
	default: { setItem: (key, value) => persist(key, value) },
}));
const { default: Onboarding } = await import("../apps/native/app/onboarding.tsx");

function control(name) {
	cursor = 0;
	controls = new Map();
	Onboarding();
	return controls.get(name);
}
function finishSlide() {
	slides.shift()({ finished: true });
	slides.shift()?.({ finished: true });
}
beforeEach(async () => {
	hooks.length = 0;
	slides = [];
	saved = new Map([["playerTag", "#PRIOR"]]);
	persist = mock(async (key, value) => { saved.set(key, value); });
	verify = mock(async () => ({ name: "Player", tag: "#NEW" }));
	await control("Button").onPress();
	finishSlide();
	control("Input").onChangeText("new");
});

test("only confirmation publishes a verified tag to Home", async () => {
	await control("Button").onPress();
	finishSlide();
	expect(saved.get("playerTag")).toBe("#PRIOR");
	await control("Button").onPress();
	finishSlide();
	expect(saved.get("playerTag")).toBe("#NEW");
	expect(control("StepIndicator").currentStep).toBe(3);
});

test("Back interrupts a forward slide without applying the discarded step", async () => {
	await control("Button").onPress();
	control("Back").onPress();
	slides.shift()({ finished: false });
	expect(control("StepIndicator").currentStep).toBe(1);
	finishSlide();
	expect(control("StepIndicator").currentStep).toBe(0);
	expect(saved.get("playerTag")).toBe("#PRIOR");
});

test("Continue during Back cannot launch another lookup", async () => {
	const pending = control("Button").onPress();
	control("Back").onPress();
	await control("Button").onPress();
	await pending;
	expect(verify).toHaveBeenCalledTimes(1);
	finishSlide();
	expect(control("StepIndicator").currentStep).toBe(0);
	expect(saved.get("playerTag")).toBe("#PRIOR");
});

test("confirmation waits for storage and can be retried after a failure", async () => {
	await control("Button").onPress();
	finishSlide();
	persist.mockRejectedValueOnce(new Error("storage full"));
	const confirmation = control("Button").onPress();
	control("Back").onPress();
	await confirmation;
	expect(slides).toHaveLength(0);
	expect(control("Button").disabled).toBe(false);
	expect(saved.get("playerTag")).toBe("#PRIOR");
	await control("Button").onPress();
	finishSlide();
	expect(saved.get("playerTag")).toBe("#NEW");
	expect(control("StepIndicator").currentStep).toBe(3);
});
