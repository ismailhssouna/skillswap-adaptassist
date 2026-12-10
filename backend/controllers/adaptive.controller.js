import User from "../models/user.model.js";
import DecisionLog from "../models/decisionLog.model.js";
import EvaluationEntry from "../models/evaluationEntry.model.js";

const DEFAULT_ADAPTIVE_PROFILE = {
	niveau_declare: "novice",
	mode_actuel: "Novice",
	sessions_reussies: 0,
	score_expertise: 15,
	usage_raccourcis: 0,
	verrou_mode: false,
	refus_expert_permanent: false,
	cooldown_sessions: 0,
	sortie_vocale: true,
	cube_app: 1,
	cube_it: 1,
	cube_domain: 1,
};

const DEFAULT_EVALUATIONS = [
	{
		scenario: "S1a — Blocage rédaction post / profil (Novice)",
		expected: "Ouverture non modale du guide SkillSwap + modèles de post (R1)",
		observed: "OK (5/6 novices publient leur 1er post en < 45 s)",
		limit_note: "1 novice souhaitait insérer un modèle de post en 1 clic",
		correction: "Bouton [Insérer modèle pro] ajouté dans l'aide R1",
		sus_score: 79.0,
	},
	{
		scenario: "S1b — Open-space bruyant 82 dB + 4G faible",
		expected: "Fort contraste sans audio (R4) + fil texte léger sans images lourdes (R5)",
		observed: "OK (< 150 ms, zéro clignotement sur pic 2 s)",
		limit_note: "Aucune oscillation grâce à l'hystérésis 5 s / 10 s",
		correction: "Seuils d'hystérésis conservés (>= 75 dB / 5 s)",
		sus_score: 83.5,
	},
	{
		scenario: "S2a/b — Montée Mode Expert & Annuler 1 clic",
		expected: "Proposition mixte R2 + vue dense + Ctrl+K + retour Standard",
		observed: "4/6 acceptent ; 2/6 dépassent les 15 s du toast",
		limit_note: "Disparition du toast après 15 s",
		correction: "Sélecteur [Mode] permanent dans la Navbar + bouton Verrouiller",
		sus_score: 77.5,
	},
	{
		scenario: "S3 — Pause lecture fil 50 s + capteur erreurs=null",
		expected: "Aucune rétrogradation automatique (Garde-fou QoC < 0.60)",
		observed: "Faux positif avant QoC ; OK après garde-fou conf < 0.60",
		limit_note: "Défilement lent du fil confondu avec de l'hésitation",
		correction: "Garde-fou QoC < 0.60 + réinitialisation du timer au scroll",
		sus_score: 81.0,
	},
];

export const getAdaptiveProfile = async (req, res) => {
	try {
		const user = await User.findById(req.user._id).select("adaptiveProfile");
		const profile = { ...DEFAULT_ADAPTIVE_PROFILE, ...(user?.adaptiveProfile?.toObject?.() || user?.adaptiveProfile || {}) };
		res.json(profile);
	} catch (error) {
		res.status(500).json({ message: "Erreur lecture profil adaptatif" });
	}
};

export const updateAdaptiveProfile = async (req, res) => {
	try {
		const user = await User.findById(req.user._id);
		const current = { ...DEFAULT_ADAPTIVE_PROFILE, ...(user.adaptiveProfile?.toObject?.() || {}) };
		const allowed = Object.keys(DEFAULT_ADAPTIVE_PROFILE);
		const next = { ...current };
		allowed.forEach((key) => {
			if (req.body[key] !== undefined) next[key] = req.body[key];
		});
		user.adaptiveProfile = next;
		await user.save();
		res.json(user.adaptiveProfile);
	} catch (error) {
		res.status(500).json({ message: "Erreur mise à jour profil adaptatif" });
	}
};

export const resetAdaptiveProfile = async (req, res) => {
	try {
		const user = await User.findById(req.user._id);
		user.adaptiveProfile = { ...DEFAULT_ADAPTIVE_PROFILE };
		await user.save();
		await DecisionLog.deleteMany({ user: req.user._id });
		res.json(user.adaptiveProfile);
	} catch (error) {
		res.status(500).json({ message: "Erreur réinitialisation profil adaptatif" });
	}
};

export const getDecisionLogs = async (req, res) => {
	try {
		const logs = await DecisionLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(40);
		res.json(logs);
	} catch (error) {
		res.status(500).json({ message: "Erreur lecture journal MongoDB" });
	}
};

export const addDecisionLog = async (req, res) => {
	try {
		const { timestamp, source, rule_label, status, qoc, reason, effect } = req.body || {};
		const doc = await DecisionLog.create({
			user: req.user._id,
			timestamp: timestamp || new Date().toLocaleTimeString("fr-FR", { hour12: false }),
			source: source || "client",
			rule_label: rule_label || "Règle",
			status: status || "OK",
			qoc: Number(qoc ?? 0.95),
			reason: reason || "",
			effect: effect || "",
		});
		res.status(201).json(doc);
	} catch (error) {
		res.status(500).json({ message: "Erreur écriture journal MongoDB" });
	}
};

export const clearDecisionLogs = async (req, res) => {
	try {
		await DecisionLog.deleteMany({ user: req.user._id });
		res.json({ cleared: true });
	} catch (error) {
		res.status(500).json({ message: "Erreur vidage journal" });
	}
};

export const getContextualHelp = async (req, res) => {
	if (req.query.simulateTimeout === "true") {
		return res.status(504).json({
			error: "Gateway Timeout simulé",
			message: "Le service distant d'aide SkillSwap ne répond pas (repli cache local R5).",
		});
	}

	const guides = {
		post_creation: {
			topic: "post_creation",
			title: "Guide SkillSwap — Rédiger un post professionnel engageant",
			steps: [
				"Commencez par une accroche claire (contexte de votre projet, compétence ou objectif).",
				"Ajoutez 2 à 3 points clés concrets ou un retour d'expérience.",
				"Terminez par une question ou un appel à échange pour encourager les connexions.",
			],
			source: "Express API (/api/v1/adaptive/help/post_creation)",
		},
		profile_setup: {
			topic: "profile_setup",
			title: "Guide SkillSwap — Optimiser votre profil professionnel",
			steps: [
				"Renseignez un titre précis (Headline) indiquant votre domaine et spécialité.",
				"Ajoutez au moins 3 compétences clés (Skills) pour améliorer vos recommandations réseau.",
				"Complétez une expérience ou formation pour atteindre 100 % de complétude.",
			],
			source: "Express API (/api/v1/adaptive/help/profile_setup)",
		},
	};

	res.json(guides[req.params.topic] || guides.post_creation);
};

export const getEvaluations = async (req, res) => {
	try {
		let rows = await EvaluationEntry.find().sort({ createdAt: 1 });
		if (rows.length === 0) {
			rows = await EvaluationEntry.insertMany(DEFAULT_EVALUATIONS);
		}
		res.json(rows);
	} catch (error) {
		res.status(500).json({ message: "Erreur lecture évaluations TD6" });
	}
};

export const addEvaluation = async (req, res) => {
	try {
		const { scenario, expected, observed, limit_note, correction, sus_score } = req.body || {};
		if (!scenario || !expected || !observed) {
			return res.status(400).json({ message: "scenario, expected et observed sont requis." });
		}
		const created = await EvaluationEntry.create({
			scenario,
			expected,
			observed,
			limit_note: limit_note || "Aucune limite signalée",
			correction: correction || "Aucune correction requise",
			sus_score: sus_score !== undefined && sus_score !== "" ? Number(sus_score) : null,
		});
		res.status(201).json(created);
	} catch (error) {
		res.status(500).json({ message: "Erreur enregistrement évaluation" });
	}
};
