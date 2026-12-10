import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { axiosInstance } from "../lib/axios";
import { SKILLSWAP_STATES } from "./skillswapScenario";
import { normalizeAndComputeContext } from "./contextManager";
import { interpretContext } from "./interpreter";
import { evaluateRules } from "./ruleEngine";

const AdaptiveContext = createContext(null);

const INITIAL_PROFILE = {
	niveau_declare: "novice",
	mode_actuel: "Novice",
	sessions_reussies: 0,
	score_expertise: 15,
	usage_raccourcis: 0,
	verrou_mode: false,
	refus_expert_permanent: false,
	cooldown_sessions: 0,
	cube_app: 1,
	cube_it: 1,
	cube_domain: 1,
};

export function computeProfileCompleteness(user) {
	if (!user) return 0;
	let pts = 20;
	if (user.headline && user.headline !== "SkillSwap User") pts += 20;
	if (user.about && user.about.trim().length > 0) pts += 15;
	if (Array.isArray(user.skills) && user.skills.length > 0) pts += 15;
	if (Array.isArray(user.experience) && user.experience.length > 0) pts += 15;
	if (Array.isArray(user.education) && user.education.length > 0) pts += 15;
	return pts;
}

export function AdaptiveProvider({ authUser, children }) {
	const [sourceMode, setSourceMode] = useState("simulator"); // 'simulator' | 'live'
	const [states] = useState(SKILLSWAP_STATES);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);

	const [profile, setProfile] = useState(INITIAL_PROFILE);
	const [rawInput, setRawInput] = useState(() => ({
		source: "simulator (t0)",
		tache_courante: SKILLSWAP_STATES[0].etat_tache,
		user: SKILLSWAP_STATES[0].user,
		environment: SKILLSWAP_STATES[0].environment,
	}));

	const [idleDismissed, setIdleDismissed] = useState(false);
	const [evaluations, setEvaluations] = useState([]);
	const [labOpen, setLabOpen] = useState(false);
	const [paletteOpen, setPaletteOpen] = useState(false);
	const [onboardingOpen, setOnboardingOpen] = useState(false);
	const [pendingPostTemplate, setPendingPostTemplate] = useState("");
	const [highlightFirstPost, setHighlightFirstPost] = useState(false);
	const [feedFilter, setFeedFilter] = useState("all");
	const [searchFocused, setSearchFocused] = useState(false);
	const [undoToast, setUndoToast] = useState({
		visible: false,
		message: "",
		remaining: 0,
		fallbackMode: "Standard",
	});

	const lastActivityRef = useRef(Date.now());
	const profileCompleteness = useMemo(() => computeProfileCompleteness(authUser), [authUser]);

	// Hydrate user profile & TD6 evaluations from MongoDB
	useEffect(() => {
		if (!authUser) return;
		Promise.all([
			axiosInstance.get("/adaptive/profile"),
			axiosInstance.get("/adaptive/evaluations"),
		])
			.then(([profRes, evalRes]) => {
				if (profRes?.data) {
					setProfile(profRes.data);
					setRawInput((prev) => ({
						...prev,
						user: {
							...prev.user,
							niveau_declare: profRes.data.niveau_declare,
							mode_actuel: profRes.data.mode_actuel,
							sessions_reussies: profRes.data.sessions_reussies,
							score_expertise: profRes.data.score_expertise,
							usage_raccourcis: profRes.data.usage_raccourcis,
						},
					}));
				}
				if (Array.isArray(evalRes?.data)) setEvaluations(evalRes.data);
			})
			.catch(() => {});
	}, [authUser]);

	const syncProfileRemote = useCallback(
		(patch) => {
			if (!authUser) return;
			axiosInstance.put("/adaptive/profile", patch).catch(() => {});
		},
		[authUser]
	);

	// Core pipeline: ContextManager -> Interpreter -> RuleEngine
	const pipeline = useMemo(() => {
		const enrichedInput = {
			...rawInput,
			user: {
				...rawInput.user,
				profile_completeness: profileCompleteness,
				connections_count: authUser?.connections?.length || 0,
			},
		};
		const ctx = normalizeAndComputeContext(enrichedInput, profile);
		const interp = interpretContext(ctx);
		const decisions = evaluateRules(ctx, interp, { idleDismissed });
		return { ctx, interp, decisions };
	}, [rawInput, profile, idleDismissed, profileCompleteness, authUser]);

	const { ctx, interp, decisions } = pipeline;

	const triggerUndoToast = useCallback((message, fallbackMode = "Standard") => {
		setUndoToast({ visible: true, message, remaining: 15, fallbackMode });
	}, []);

	useEffect(() => {
		if (!undoToast.visible) return undefined;
		const id = window.setInterval(() => {
			setUndoToast((prev) => {
				if (!prev.visible) return prev;
				if (prev.remaining <= 1) return { ...prev, visible: false, remaining: 0 };
				return { ...prev, remaining: prev.remaining - 1 };
			});
		}, 1000);
		return () => window.clearInterval(id);
	}, [undoToast.visible]);

	const applySimulatorState = useCallback(
		(index) => {
			const clamped = Math.max(0, Math.min(states.length - 1, index));
			const sim = states[clamped];
			if (!sim) return;

			setCurrentIndex(clamped);
			setSourceMode("simulator");
			setIdleDismissed(false);

			if (sim.action_utilisateur === "accept_expert") {
				triggerUndoToast("Mode Expert activé suite à la règle R4.", "Standard");
			}

			const patch = {
				niveau_declare: sim.user.niveau_declare,
				mode_actuel: sim.user.mode_actuel,
				sessions_reussies: sim.user.sessions_reussies,
				score_expertise: sim.user.score_expertise,
				usage_raccourcis: sim.user.usage_raccourcis,
			};
			setProfile((p) => ({ ...p, ...patch }));
			syncProfileRemote(patch);

			setRawInput({
				source: `simulator (${sim.id})`,
				tache_courante: sim.etat_tache,
				user: sim.user,
				environment: sim.environment,
			});
		},
		[states, syncProfileRemote, triggerUndoToast]
	);

	useEffect(() => {
		if (!isPlaying) return undefined;
		const id = window.setInterval(() => {
			setCurrentIndex((prev) => {
				if (prev >= states.length - 1) {
					setIsPlaying(false);
					return prev;
				}
				const next = prev + 1;
				applySimulatorState(next);
				return next;
			});
		}, 2600);
		return () => window.clearInterval(id);
	}, [isPlaying, states.length, applySimulatorState]);

	// Real 5-second idle tracker in Live UI mode
	useEffect(() => {
		if (!authUser || sourceMode !== "live") return undefined;

		function markActive() {
			lastActivityRef.current = Date.now();
			setIdleDismissed(false);
			setRawInput((prev) => {
				if (prev.user.idle_s === 0) return prev;
				return { ...prev, user: { ...prev.user, idle_s: 0 } };
			});
		}

		window.addEventListener("pointerdown", markActive);
		window.addEventListener("keydown", markActive);
		window.addEventListener("scroll", markActive, { passive: true });

		const id = window.setInterval(() => {
			const elapsed = Math.floor((Date.now() - lastActivityRef.current) / 1000);
			setRawInput((prev) => {
				if (prev.user.idle_s === elapsed) return prev;
				return { ...prev, source: "live", user: { ...prev.user, idle_s: elapsed } };
			});
		}, 1000);

		return () => {
			window.clearInterval(id);
			window.removeEventListener("pointerdown", markActive);
			window.removeEventListener("keydown", markActive);
			window.removeEventListener("scroll", markActive);
		};
	}, [authUser, sourceMode]);

	// Global Ctrl+K shortcut for Expert Command Palette
	useEffect(() => {
		if (!authUser) return undefined;
		function onKeyDown(e) {
			if (e.key === "Escape") {
				setPaletteOpen(false);
				return;
			}
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setPaletteOpen((o) => !o);
				setProfile((p) => {
					const nextRacc = (p.usage_raccourcis || 0) + 1;
					syncProfileRemote({ usage_raccourcis: nextRacc });
					return { ...p, usage_raccourcis: nextRacc };
				});
				setRawInput((prev) => ({
					...prev,
					user: { ...prev.user, usage_raccourcis: (prev.user.usage_raccourcis || 0) + 1 },
				}));
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [authUser, syncProfileRemote]);

	const handleManualUpdate = useCallback(
		(patch) => {
			if (patch.idle_s !== undefined && patch.idle_s >= 5) {
				setIdleDismissed(false);
			}
			if (patch.score_expertise !== undefined || patch.usage_raccourcis !== undefined) {
				const profPatch = {};
				if (patch.score_expertise !== undefined) profPatch.score_expertise = patch.score_expertise;
				if (patch.usage_raccourcis !== undefined) profPatch.usage_raccourcis = patch.usage_raccourcis;
				setProfile((p) => ({ ...p, ...profPatch }));
				syncProfileRemote(profPatch);
			}
			setRawInput((prev) => ({
				...prev,
				source: sourceMode === "live" ? "live_manual" : "manual_sliders",
				user: {
					...prev.user,
					idle_s: patch.idle_s ?? prev.user.idle_s,
					usage_raccourcis: patch.usage_raccourcis ?? prev.user.usage_raccourcis,
					score_expertise: patch.score_expertise ?? prev.user.score_expertise,
				},
				environment: {
					...prev.environment,
					temperature_c: patch.temperature_c ?? prev.environment.temperature_c,
					saison: patch.saison ?? prev.environment.saison,
					meteo: patch.meteo ?? prev.environment.meteo,
				},
			}));
		},
		[sourceMode, syncProfileRemote]
	);

	const recordActionSuccess = useCallback(
		(usedShortcut = false) => {
			lastActivityRef.current = Date.now();
			const nextSessions = (profile.sessions_reussies || 0) + 1;
			const nextScore = Math.min(100, (profile.score_expertise || 15) + (usedShortcut ? 20 : 15));
			const nextRacc = (profile.usage_raccourcis || 0) + (usedShortcut ? 1 : 0);
			const nextCooldown = Math.max(0, (profile.cooldown_sessions || 0) - 1);

			const patch = {
				sessions_reussies: nextSessions,
				score_expertise: nextScore,
				usage_raccourcis: nextRacc,
				cooldown_sessions: nextCooldown,
			};
			setProfile((p) => ({ ...p, ...patch }));
			syncProfileRemote(patch);
			setRawInput((prev) => ({
				...prev,
				source: "user_action",
				user: { ...prev.user, ...patch, idle_s: 0 },
			}));
		},
		[profile, syncProfileRemote]
	);

	const value = {
		authUser,
		profile,
		ctx,
		interp,
		decisions,
		sourceMode,
		setSourceMode: (m) => {
			setSourceMode(m);
			setIdleDismissed(false);
			if (m === "live") {
				lastActivityRef.current = Date.now();
				setRawInput((prev) => ({
					...prev,
					source: "live",
					user: { ...prev.user, idle_s: 0 },
				}));
			} else {
				applySimulatorState(currentIndex);
			}
		},
		states,
		currentIndex,
		isPlaying,
		togglePlay: () => setIsPlaying((p) => !p),
		applySimulatorState,
		handleManualUpdate,
		resetAll: () => {
			setIsPlaying(false);
			setIdleDismissed(false);
			if (authUser) axiosInstance.post("/adaptive/profile/reset").catch(() => {});
			setProfile(INITIAL_PROFILE);
			applySimulatorState(0);
		},
		setModeManual: (chosenMode) => {
			const prevMode = profile.mode_actuel;
			setProfile((p) => ({ ...p, mode_actuel: chosenMode }));
			syncProfileRemote({ mode_actuel: chosenMode });
			setRawInput((prev) => ({
				...prev,
				source: "user_override",
				user: { ...prev.user, mode_actuel: chosenMode },
			}));
			if (chosenMode !== prevMode) {
				triggerUndoToast(`Mode changé vers ${chosenMode}.`, prevMode);
			}
		},
		toggleLock: () => {
			const next = !profile.verrou_mode;
			setProfile((p) => ({ ...p, verrou_mode: next }));
			syncProfileRemote({ verrou_mode: next });
		},
		acceptExpert: () => {
			setProfile((p) => ({ ...p, mode_actuel: "Expert" }));
			syncProfileRemote({ mode_actuel: "Expert" });
			triggerUndoToast("Mode Expert activé (R4). Réversible en 1 clic.", "Standard");
			setRawInput((prev) => ({
				...prev,
				source: "user_accept_R4",
				user: { ...prev.user, mode_actuel: "Expert" },
			}));
		},
		stayStandard: () => {
			setProfile((p) => ({ ...p, cooldown_sessions: 5 }));
			syncProfileRemote({ cooldown_sessions: 5 });
		},
		neverExpert: () => {
			setProfile((p) => ({ ...p, refus_expert_permanent: true }));
			syncProfileRemote({ refus_expert_permanent: true });
		},
		undoToast,
		handleUndo: () => {
			const target = undoToast.fallbackMode || "Standard";
			setUndoToast((u) => ({ ...u, visible: false, remaining: 0 }));
			setProfile((p) => ({ ...p, mode_actuel: target }));
			syncProfileRemote({ mode_actuel: target });
			setRawInput((prev) => ({
				...prev,
				source: "user_undo_1click",
				user: { ...prev.user, mode_actuel: target },
			}));
		},
		dismissIdleSuggestion: () => {
			lastActivityRef.current = Date.now();
			setIdleDismissed(true);
			setRawInput((prev) => ({ ...prev, user: { ...prev.user, idle_s: 0 } }));
		},
		applyOnboarding: (patch) => {
			setProfile((p) => ({ ...p, ...patch }));
			syncProfileRemote(patch);
			setRawInput((prev) => ({
				...prev,
				source: "user_onboarding_cube",
				user: {
					...prev.user,
					niveau_declare: patch.niveau_declare,
					mode_actuel: patch.mode_actuel,
					score_expertise: patch.score_expertise,
				},
			}));
		},
		labOpen,
		setLabOpen,
		paletteOpen,
		setPaletteOpen,
		onboardingOpen,
		setOnboardingOpen,
		pendingPostTemplate,
		setPendingPostTemplate,
		highlightFirstPost,
		setHighlightFirstPost,
		feedFilter,
		setFeedFilter,
		searchFocused,
		setSearchFocused,
		evaluations,
		addEvaluation: (entry) => {
			axiosInstance
				.post("/adaptive/evaluations", entry)
				.then((res) => setEvaluations((prev) => [...prev, res.data]))
				.catch(() => setEvaluations((prev) => [...prev, entry]));
		},
		recordActionSuccess,
	};

	return <AdaptiveContext.Provider value={value}>{children}</AdaptiveContext.Provider>;
}

export function useAdaptive() {
	return useContext(AdaptiveContext);
}
