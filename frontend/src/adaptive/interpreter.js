import { computeDynamicPalette } from "./colorPaletteEngine";

const SEASON_LABELS = {
	spring: "Printemps",
	summer: "Été",
	autumn: "Automne",
	winter: "Hiver",
};

const WEATHER_LABELS = {
	sunny: "Ensoleillé",
	rainy: "Pluvieux",
	windy: "Venteux",
	snowy: "Neigeux",
};

const WEATHER_ICONS = {
	sunny: "☀️",
	rainy: "🌧️",
	windy: "💨",
	snowy: "❄️",
};

/**
 * Interprète la température, la saison, la météo, la classe d'expertise et l'inactivité (5 s).
 */
export function interpretContext(ctx) {
	const { temperature_c, saison, meteo } = ctx.environment;
	const u = ctx.user;

	// 1. Palette dynamique multi-couleurs (16 combinaisons + modulation température continue)
	const palette = computeDynamicPalette({ temperature_c, saison, meteo });
	const temperatureBand = temperature_c <= 10 ? "froid" : temperature_c >= 26 ? "chaud" : "doux";

	// 2. Niveau de description selon la classe utilisateur
	const descriptionLevel =
		u.mode_actuel === "Novice" ? "détaillé" : u.mode_actuel === "Expert" ? "minimal" : "modéré";

	// 3. Détection d'inactivité (seuil 5 secondes)
	const isIdle5s = u.idle_s >= 5;

	// 4. Candidat à la montée en Mode Expert par apprentissage
	const candidatExpert =
		u.score_expertise >= 75 && u.usage_raccourcis >= 8 && u.sessions_reussies >= 3;

	const climateSummary = `${WEATHER_ICONS[meteo] || "🌤️"} ${temperature_c}°C · ${
		SEASON_LABELS[saison] || saison
	} (${WEATHER_LABELS[meteo] || meteo})`;

	const details = [
		`Palette « ${palette.paletteName} » (${climateSummary})`,
		`Classe ${u.mode_actuel} → descriptions niveau ${descriptionLevel}`,
	];
	if (isIdle5s) {
		details.push(`Inactivité détectée (${u.idle_s} s ≥ 5 s) → suggestion d'action`);
	}
	if (candidatExpert) {
		details.push(`Maîtrise confirmée (score ${u.score_expertise}, ${u.usage_raccourcis} raccourcis)`);
	}

	return {
		palette,
		climateTheme: palette.paletteKey,
		climateSummary,
		temperatureBand,
		descriptionLevel,
		isIdle5s,
		candidatExpert,
		details,
		summary: details[0],
	};
}
