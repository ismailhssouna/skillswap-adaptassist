import { useNavigate } from "react-router-dom";
import { useAdaptive } from "../../adaptive/AdaptiveContext";

const CommandPaletteModal = () => {
	const { paletteOpen, setPaletteOpen, authUser, setModeManual, setLabOpen, setOnboardingOpen } = useAdaptive();
	const navigate = useNavigate();

	if (!paletteOpen) return null;

	function run(fn) {
		setPaletteOpen(false);
		fn();
	}

	return (
		<div
			className='fixed inset-0 bg-black/55 z-50 grid place-items-center p-4'
			onClick={(e) => {
				if (e.target === e.currentTarget) setPaletteOpen(false);
			}}
		>
			<div className='bg-white text-slate-900 rounded-xl shadow-2xl max-w-md w-full p-4'>
				<div className='flex items-center justify-between mb-3'>
					<strong className='text-sm'>⌘ Palette de commandes rapides (Expert)</strong>
					<button type='button' className='btn btn-xs btn-ghost' onClick={() => setPaletteOpen(false)}>
						Échap ✕
					</button>
				</div>
				<div className='space-y-2 text-sm'>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => navigate("/"))}
					>
						<span>Aller au Fil d&apos;actualité (Home)</span>
						<kbd className='kbd kbd-xs'>/</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => navigate("/network"))}
					>
						<span>Ouvrir Mon Réseau (My Network)</span>
						<kbd className='kbd kbd-xs'>/network</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => navigate("/search"))}
					>
						<span>Rechercher des profils ou posts</span>
						<kbd className='kbd kbd-xs'>/search</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => navigate(`/profile/${authUser?.username}`))}
					>
						<span>Éditer Mon Profil</span>
						<kbd className='kbd kbd-xs'>Me</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => setLabOpen((o) => !o))}
					>
						<span>Afficher / Masquer Labo IHM</span>
						<kbd className='kbd kbd-xs'>Labo</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => setOnboardingOpen(true))}
					>
						<span>Calibrer mon niveau</span>
						<kbd className='kbd kbd-xs'>Profil</kbd>
					</button>
					<button
						type='button'
						className='w-full flex justify-between items-center px-3 py-2 rounded border hover:bg-blue-50'
						onClick={() => run(() => setModeManual("Standard"))}
					>
						<span>Revenir au Mode Standard</span>
						<kbd className='kbd kbd-xs'>Annuler</kbd>
					</button>
				</div>
			</div>
		</div>
	);
};

export default CommandPaletteModal;
