import { useAdaptive } from "../../adaptive/AdaptiveContext";

const AdaptiveLabDrawer = () => {
	const {
		labOpen,
		setLabOpen,
		sourceMode,
		setSourceMode,
		states,
		currentIndex,
		isPlaying,
		togglePlay,
		applySimulatorState,
		handleManualUpdate,
		resetAll,
		ctx,
		interp,
		decisions,
	} = useAdaptive();

	if (!labOpen) {
		return (
			<button
				type='button'
				onClick={() => setLabOpen(true)}
				className='fixed bottom-3 right-4 z-40 bg-slate-900/95 hover:bg-slate-800 text-sky-300 border border-slate-600 rounded-full px-4 py-2 text-xs font-bold shadow-2xl flex items-center gap-2'
			>
				🎛️ Labo IHM ▲
			</button>
		);
	}

	const curSim = states[currentIndex] || states[0];
	const rulesText = decisions.triggeredRules.join(", ");

	return (
		<section className='fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[min(1120px,96vw)] max-h-[45vh] overflow-y-auto bg-slate-900/95 backdrop-blur text-slate-100 rounded-xl border border-slate-600 p-4 shadow-2xl'>
			<div className='flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-700'>
				<div>
					<strong className='text-sm text-sky-300'>🎛️ Labo IHM Pervasive (Variables ciblées) :</strong>{" "}
					<span className='text-xs text-slate-300'>
						Météo/Saison/Température · Classe d&apos;expertise · Inactivité 5 s
					</span>
				</div>
				<button
					type='button'
					className='btn btn-xs btn-ghost text-slate-300'
					onClick={() => setLabOpen(false)}
				>
					Fermer ✕
				</button>
			</div>

			{/* Contrôles ciblés en 2 colonnes épurées */}
			<div className='grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4 text-xs'>
				{/* Col 1 : Source & Timeline */}
				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700'>
					<div className='flex gap-2 mb-2'>
						<button
							type='button'
							className={`btn btn-xs flex-1 ${sourceMode === "simulator" ? "btn-primary" : "btn-outline text-slate-200"}`}
							onClick={() => setSourceMode("simulator")}
						>
							Simulateur (6 états)
						</button>
						<button
							type='button'
							className={`btn btn-xs flex-1 ${sourceMode === "live" ? "btn-primary" : "btn-outline text-slate-200"}`}
							onClick={() => setSourceMode("live")}
						>
							Live UI (Timer 5 s réel)
						</button>
					</div>

					<p className='text-slate-300 mb-2'>
						{sourceMode === "simulator"
							? `[${curSim.label || "Config " + (currentIndex + 1)}] ${curSim.lieu} — ${curSim.description}`
							: "Mode Live actif : ne touchez à rien pendant 5 s pour voir le pop-up de suggestion apparaître !"}
					</p>

					<div className='flex flex-wrap gap-1 mb-2'>
						{states.map((st, idx) => (
							<button
								key={st.id}
								type='button'
								className={`px-2 py-1 rounded text-[11px] font-bold border ${
									idx === currentIndex
										? "bg-blue-600 border-blue-400 text-white"
										: "bg-slate-900 border-slate-600 text-slate-200"
								}`}
								onClick={() => applySimulatorState(idx)}
							>
								{st.label || `Config ${idx + 1}`}
							</button>
						))}
					</div>

					<div className='flex flex-wrap gap-1'>
						<button
							type='button'
							className='btn btn-xs btn-outline text-slate-200'
							onClick={() => applySimulatorState(currentIndex - 1)}
						>
							◀ Préc.
						</button>
						<button type='button' className='btn btn-xs btn-primary' onClick={togglePlay}>
							{isPlaying ? "⏸ Pause" : "▶ Auto"}
						</button>
						<button
							type='button'
							className='btn btn-xs btn-outline text-slate-200'
							onClick={() => applySimulatorState(currentIndex + 1)}
						>
							Suiv. ▶
						</button>
						<button type='button' className='btn btn-xs btn-ghost text-slate-300' onClick={resetAll}>
							↺ Réinit.
						</button>
					</div>
				</div>

				{/* Col 2 : Variables environnementales & utilisateur essentielles */}
				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700 grid grid-cols-2 gap-2'>
					<label>
						Température ext. ({ctx.environment.temperature_c} °C)
						<input
							type='range'
							min='-5'
							max='42'
							className='w-full'
							value={ctx.environment.temperature_c}
							onChange={(e) => handleManualUpdate({ temperature_c: Number(e.target.value) })}
						/>
					</label>
					<label>
						Inactivité / Idle ({ctx.user.idle_s} s)
						<input
							type='range'
							min='0'
							max='15'
							className='w-full'
							value={ctx.user.idle_s}
							onChange={(e) => handleManualUpdate({ idle_s: Number(e.target.value) })}
						/>
					</label>

					<select
						aria-label='Saison'
						className='select select-xs bg-slate-900 border-slate-600'
						value={ctx.environment.saison}
						onChange={(e) => handleManualUpdate({ saison: e.target.value })}
					>
						<option value='spring'>Saison : Printemps</option>
						<option value='summer'>Saison : Été</option>
						<option value='autumn'>Saison : Automne</option>
						<option value='winter'>Saison : Hiver</option>
					</select>

					<select
						aria-label='Météo'
						className='select select-xs bg-slate-900 border-slate-600'
						value={ctx.environment.meteo}
						onChange={(e) => handleManualUpdate({ meteo: e.target.value })}
					>
						<option value='sunny'>Météo : Ensoleillé</option>
						<option value='rainy'>Météo : Pluvieux</option>
						<option value='windy'>Météo : Venteux</option>
						<option value='snowy'>Météo : Neigeux</option>
					</select>

					<label className='col-span-2'>
						Score expertise ({ctx.user.score_expertise})
						<input
							type='range'
							min='0'
							max='100'
							className='w-full'
							value={ctx.user.score_expertise}
							onChange={(e) => handleManualUpdate({ score_expertise: Number(e.target.value) })}
						/>
					</label>
				</div>
			</div>

			{/* Chaîne en direct */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs'>
				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700 font-mono space-y-1'>
					<h4 className='text-sky-300 font-bold uppercase mb-1'>1. Contexte PUE</h4>
					<div>mode: {ctx.user.mode_actuel}</div>
					<div>idle_s: {ctx.user.idle_s} s</div>
					<div>score: {ctx.user.score_expertise} / racc: {ctx.user.usage_raccourcis}</div>
					<div>temp: {ctx.environment.temperature_c} °C</div>
					<div>saison: {ctx.environment.saison} | meteo: {ctx.environment.meteo}</div>
				</div>

				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700 space-y-1'>
					<h4 className='text-sky-300 font-bold uppercase mb-1'>2. Interprétation</h4>
					<div className='font-mono'>palette: <strong>{interp.climateTheme}</strong></div>
					<div className='font-mono'>descriptions: <strong>{interp.descriptionLevel}</strong></div>
					{interp.details.map((d, i) => (
						<div key={i}>• {d}</div>
					))}
				</div>

				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700 space-y-1'>
					<h4 className='text-sky-300 font-bold uppercase mb-1'>3. Règles ECA</h4>
					<div className='font-mono'>Actives: <strong>{rulesText}</strong></div>
					{decisions.explanations.map((ex, i) => (
						<div key={i}>{ex}</div>
					))}
				</div>

				<div className='bg-slate-800 rounded-lg p-3 border border-slate-700 space-y-1'>
					<h4 className='text-sky-300 font-bold uppercase mb-1'>4. Effet visible IHM</h4>
					{decisions.effects.map((ef, i) => (
						<div key={i}>✓ {ef}</div>
					))}
					{decisions.palette?.swatches && (
						<div className='pt-2 mt-2 border-t border-slate-700'>
							<div className='text-[11px] text-slate-300 mb-1'>Nuancier actif :</div>
							<div className='flex items-center gap-2'>
								<span
									title='Nav'
									className='inline-block size-5 rounded border border-white/30'
									style={{ backgroundColor: decisions.palette.swatches.navStart }}
								/>
								<span
									title='Accent'
									className='inline-block size-5 rounded border border-white/30'
									style={{ backgroundColor: decisions.palette.swatches.accent }}
								/>
								<span
									title='Fond'
									className='inline-block size-5 rounded border border-white/30'
									style={{ backgroundColor: decisions.palette.swatches.bg }}
								/>
								<span
									title='Bordure'
									className='inline-block size-5 rounded border border-white/30'
									style={{ backgroundColor: decisions.palette.swatches.border }}
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default AdaptiveLabDrawer;
