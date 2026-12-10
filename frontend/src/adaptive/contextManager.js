/**
 * Context Manager SkillSwap (Modèle épuré et ciblé) :
 * - User : classe d'expertise (Novice / Standard / Expert), score, raccourcis, inactivité (idle_s), complétude profil
 * - Environment : température extérieure (°C), saison, météo
 */
export function normalizeAndComputeContext(payload, profile) {
	const src = payload.source || "simulator";
	const u = payload.user || {};
	const e = payload.environment || {};

	return {
		timestamp: new Date().toISOString(),
		source: src,
		tache_courante: payload.tache_courante || "T1_decouverte",
		user: {
			niveau_declare: u.niveau_declare ?? profile.niveau_declare ?? "novice",
			mode_actuel: u.mode_actuel ?? profile.mode_actuel ?? "Novice",
			sessions_reussies: u.sessions_reussies ?? profile.sessions_reussies ?? 0,
			score_expertise: u.score_expertise ?? profile.score_expertise ?? 15,
			usage_raccourcis: u.usage_raccourcis ?? profile.usage_raccourcis ?? 0,
			idle_s: u.idle_s ?? 0,
			verrou_mode: Boolean(profile.verrou_mode),
			refus_expert_permanent: Boolean(profile.refus_expert_permanent),
			cooldown_sessions: profile.cooldown_sessions ?? 0,
			profile_completeness: u.profile_completeness ?? 20,
			connections_count: u.connections_count ?? 0,
			posts_count: u.posts_count ?? 0,
		},
		environment: {
			temperature_c: e.temperature_c !== undefined ? Number(e.temperature_c) : 20,
			saison: e.saison || "spring",
			meteo: e.meteo || "sunny",
		},
	};
}
