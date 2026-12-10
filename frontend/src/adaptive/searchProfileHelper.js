export function getPrimarySkill(user) {
	if (!user || !Array.isArray(user.skills)) return null;
	const valid = user.skills
		.map((s) => (typeof s === "string" ? s.trim() : ""))
		.filter(Boolean);
	return valid.length > 0 ? valid[0] : null;
}

export function getUserLocation(user) {
	if (!user || typeof user.location !== "string") return null;
	const trimmed = user.location.trim();
	return trimmed.length > 0 ? trimmed : null;
}

export function getCommonSkills(authUser, targetUser) {
	if (!authUser || !targetUser) return [];
	if (authUser._id && targetUser._id && authUser._id === targetUser._id) return [];
	const mySkills = Array.isArray(authUser.skills)
		? authUser.skills.map((s) => (typeof s === "string" ? s.trim().toLowerCase() : "")).filter(Boolean)
		: [];
	if (mySkills.length === 0 || !Array.isArray(targetUser.skills)) return [];

	const mySet = new Set(mySkills);
	return targetUser.skills.filter(
		(s) => typeof s === "string" && mySet.has(s.trim().toLowerCase())
	);
}
