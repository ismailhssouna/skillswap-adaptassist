import { useAdaptive } from "../../adaptive/AdaptiveContext";

const AdaptiveBanners = () => {
	const { ctx, decisions, acceptExpert, stayStandard, neverExpert } = useAdaptive();

	if (!decisions.proposeExpertBanner) return null;

	return (
		<div className='mb-4 bg-blue-50 border border-blue-300 text-blue-950 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm'>
			<div className='text-sm'>
				<strong>💡 Proposition Mode Expert (R4 — Apprentissage) :</strong> Vous avez validé{" "}
				{ctx.user.sessions_reussies} actions avec {ctx.user.usage_raccourcis} raccourcis. Activer le{" "}
				<strong>Mode Expert</strong> (interface épurée + palette <code>Ctrl+K</code>) ?
			</div>
			<div className='flex flex-wrap gap-2'>
				<button type='button' className='btn btn-xs btn-primary' onClick={acceptExpert}>
					Activer Mode Expert
				</button>
				<button type='button' className='btn btn-xs btn-outline' onClick={stayStandard}>
					Rester en Standard
				</button>
				<button type='button' className='btn btn-xs btn-ghost' onClick={neverExpert}>
					Ne plus proposer
				</button>
			</div>
		</div>
	);
};

export default AdaptiveBanners;
