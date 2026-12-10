/**
 * Moteur de Règles ECA focalisé (R1 à R4) :
 * - R1 : Palette dynamique Météo / Saison / Température (16 combinaisons + modulation continue)
 * - R2 : Niveau de description et densité (Novice / Standard / Expert)
 * - R3 : Suggestion proactive après 5 s d'inactivité (adapté au niveau)
 * - R4 : Proposition proactive du Mode Expert (initiative mixte)
 */
export function evaluateRules(ctx, interp, uiFlags = {}) {
	const u = ctx.user;
	const mode = u.mode_actuel;

	const decisions = {
		palette: interp.palette,
		themeClass: interp.climateTheme,
		climateSummary: interp.climateSummary,
		descriptionLevel: interp.descriptionLevel,
		targetMode: mode,
		showIdleSuggestion: interp.isIdle5s && !uiFlags.idleDismissed,
		proposeExpertBanner: false,
		triggeredRules: ["R1", "R2"],
		explanations: [
			`R1 (Palette) : ${interp.climateSummary} → « ${interp.palette.paletteName} »`,
			`R2 (Classe ${mode}) : niveau de description ${interp.descriptionLevel}`,
		],
		effects: [
			`Palette : ${interp.palette.paletteName}`,
			mode === "Novice"
				? "Guides détaillés, modèles de posts et checklist profil"
				: mode === "Expert"
				? "Vue dense épurée, barre Pro et raccourcis Ctrl+K / Ctrl+Entrée"
				: "Interface équilibrée avec indications concises",
		],
	};

	if (decisions.showIdleSuggestion) {
		decisions.triggeredRules.push("R3");
		decisions.explanations.push(
			`R3 (Inactivité ${u.idle_s} s ≥ 5 s) : pop-up de suggestion calibré pour le mode ${mode}.`
		);
		decisions.effects.push(`Pop-up de suggestion 5 s affiché (style ${mode})`);
	}

	if (
		mode === "Standard" &&
		interp.candidatExpert &&
		!u.verrou_mode &&
		!u.refus_expert_permanent &&
		u.cooldown_sessions === 0
	) {
		decisions.proposeExpertBanner = true;
		decisions.triggeredRules.push("R4");
		decisions.explanations.push(
			`R4 (Initiative Mixte) : Score ${u.score_expertise} et ${u.usage_raccourcis} raccourcis → proposition Mode Expert.`
		);
		decisions.effects.push("Bannière proposant le Mode Expert");
	}

	return decisions;
}
