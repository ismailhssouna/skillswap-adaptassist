import { useState } from "react";
import { useAdaptive } from "../../adaptive/AdaptiveContext";

const LEVELS = [
	{ val: 1, label: "Débutant (1)" },
	{ val: 2, label: "Intermédiaire (2)" },
	{ val: 3, label: "Avancé (3)" },
];

const OnboardingModal = () => {
	const { onboardingOpen, setOnboardingOpen, profile, applyOnboarding } = useAdaptive();
	const [cubeApp, setCubeApp] = useState(profile.cube_app || 1);
	const [cubeIt, setCubeIt] = useState(profile.cube_it || 1);
	const [cubeDomain, setCubeDomain] = useState(profile.cube_domain || 1);

	if (!onboardingOpen) return null;

	const avg = (cubeApp + cubeIt + cubeDomain) / 3;
	const computedScore = Math.round(((avg - 1) / 2) * 75 + 15);
	const recommendedMode = computedScore >= 75 ? "Expert" : computedScore >= 40 ? "Standard" : "Novice";
	const declaredLevel =
		recommendedMode === "Expert" ? "expert" : recommendedMode === "Standard" ? "intermediaire" : "novice";

	function handleSave() {
		applyOnboarding({
			cube_app: cubeApp,
			cube_it: cubeIt,
			cube_domain: cubeDomain,
			niveau_declare: declaredLevel,
			mode_actuel: recommendedMode,
			score_expertise: computedScore,
		});
		setOnboardingOpen(false);
	}

	return (
		<div
			className='fixed inset-0 bg-black/55 z-50 grid place-items-center p-4'
			onClick={(e) => {
				if (e.target === e.currentTarget) setOnboardingOpen(false);
			}}
		>
			<div className='bg-white text-slate-900 rounded-xl shadow-2xl max-w-lg w-full p-5'>
				<div className='flex items-center justify-between mb-2'>
					<strong className='text-base'>🧭 Onboarding — Calibrage du profil SkillSwap</strong>
					<button type='button' className='btn btn-xs btn-ghost' onClick={() => setOnboardingOpen(false)}>
						Fermer ✕
					</button>
				</div>
				<p className='text-xs text-slate-600 mb-4'>
					Calibrez vos trois axes d&apos;expertise pour adapter l&apos;accompagnement SkillSwap (modèles guidés
					vs vue dense + raccourcis).
				</p>

				<div className='space-y-3 mb-4'>
					<div>
						<label className='block text-xs font-semibold mb-1'>
							1. Expérience des réseaux professionnels
						</label>
						<div className='grid grid-cols-3 gap-2'>
							{LEVELS.map((l) => (
								<button
									key={l.val}
									type='button'
									className={`btn btn-xs ${cubeApp === l.val ? "btn-primary" : "btn-outline"}`}
									onClick={() => setCubeApp(l.val)}
								>
									{l.label}
								</button>
							))}
						</div>
					</div>

					<div>
						<label className='block text-xs font-semibold mb-1'>
							2. Aisance informatique (raccourcis Ctrl+K, édition rapide)
						</label>
						<div className='grid grid-cols-3 gap-2'>
							{LEVELS.map((l) => (
								<button
									key={l.val}
									type='button'
									className={`btn btn-xs ${cubeIt === l.val ? "btn-primary" : "btn-outline"}`}
									onClick={() => setCubeIt(l.val)}
								>
									{l.label}
								</button>
							))}
						</div>
					</div>

					<div>
						<label className='block text-xs font-semibold mb-1'>
							3. Maturité du profil &amp; réseautage métier
						</label>
						<div className='grid grid-cols-3 gap-2'>
							{LEVELS.map((l) => (
								<button
									key={l.val}
									type='button'
									className={`btn btn-xs ${cubeDomain === l.val ? "btn-primary" : "btn-outline"}`}
									onClick={() => setCubeDomain(l.val)}
								>
									{l.label}
								</button>
							))}
						</div>
					</div>
				</div>

				<div className='bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs mb-4'>
					<strong>Profil recommandé : Mode {recommendedMode}</strong> (Score : {computedScore}/100)
				</div>

				<div className='flex justify-end gap-2'>
					<button type='button' className='btn btn-sm btn-ghost' onClick={() => setOnboardingOpen(false)}>
						Annuler
					</button>
					<button type='button' className='btn btn-sm btn-primary' onClick={handleSave}>
						Appliquer &amp; Enregistrer
					</button>
				</div>
			</div>
		</div>
	);
};

export default OnboardingModal;
