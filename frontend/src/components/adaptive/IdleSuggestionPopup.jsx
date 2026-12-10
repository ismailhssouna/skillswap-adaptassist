import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { axiosInstance } from "../../lib/axios";
import { useAdaptive } from "../../adaptive/AdaptiveContext";
import { getPrimarySkill, getUserLocation } from "../../adaptive/searchProfileHelper";

const FIRST_POST_SUGGESTION =
	"👋 Bonjour SkillSwap ! Voici mon premier partage sur mes compétences actuelles. Ravi(e) d'échanger et de collaborer avec la communauté !";
const NEW_POST_SUGGESTION =
	"💡 Nouvelle publication sur mes projets et compétences du moment sur SkillSwap. Ouvert(e) aux échanges !";

const IdleSuggestionPopup = () => {
	const {
		authUser,
		ctx,
		decisions,
		labOpen,
		dismissIdleSuggestion,
		setPendingPostTemplate,
		setHighlightFirstPost,
		setPaletteOpen,
		searchFocused,
		setSearchFocused,
	} = useAdaptive();
	const navigate = useNavigate();
	const location = useLocation();

	const { data: posts } = useQuery({
		queryKey: ["posts"],
		queryFn: async () => {
			const res = await axiosInstance.get("/posts");
			return res.data;
		},
		enabled: !!authUser,
	});

	if (!decisions.showIdleSuggestion) return null;

	const hasPosted =
		Array.isArray(posts) &&
		posts.some((p) => (p.author?._id || p.author) === authUser?._id);

	const mode = ctx.user.mode_actuel;
	const completeness = ctx.user.profile_completeness;
	const incomplete = completeness < 80;
	const posClass = labOpen ? "top-20 left-5" : "bottom-5 left-5";
	const isInSearchContext = searchFocused || location.pathname === "/search";
	const primarySkill = getPrimarySkill(authUser);
	const userLocation = getUserLocation(authUser);

	function goSearchSkill(skillQuery) {
		dismissIdleSuggestion();
		setSearchFocused(false);
		navigate(`/search?q=${encodeURIComponent(skillQuery)}&filter=skill`);
	}

	function goSearchLocation(locQuery) {
		dismissIdleSuggestion();
		setSearchFocused(false);
		navigate(`/search?q=${encodeURIComponent(locQuery)}&filter=location`);
	}

	function goSearchTopic(topic) {
		dismissIdleSuggestion();
		setSearchFocused(false);
		navigate(`/search?q=${encodeURIComponent(topic)}`);
	}

	function goCustomizeProfile() {
		dismissIdleSuggestion();
		setSearchFocused(false);
		navigate(`/profile/${authUser?.username}`);
	}

	function goConnectPeople() {
		dismissIdleSuggestion();
		setSearchFocused(false);
		navigate("/network");
	}

	function goCreatePost() {
		dismissIdleSuggestion();
		setPendingPostTemplate(hasPosted ? NEW_POST_SUGGESTION : FIRST_POST_SUGGESTION);
		navigate("/");
	}

	function goInteractPost() {
		dismissIdleSuggestion();
		setHighlightFirstPost(true);
		navigate("/");
		window.setTimeout(() => setHighlightFirstPost(false), 5000);
	}

	// SEARCH-TRIGGERED IDLE HELP (R3)
	if (isInSearchContext) {
		if (mode === "Expert") {
			const quickSkill = primarySkill || "React";
			return (
				<div
					data-idle-popup='true'
					className={`fixed ${posClass} z-40 bg-slate-900 text-white border border-sky-400 rounded-full px-4 py-2 shadow-xl flex items-center gap-3 text-xs`}
				>
					<span>🔍 Inactif {ctx.user.idle_s} s en recherche —</span>
					<button
						type='button'
						className='underline text-sky-300 font-semibold'
						onClick={() => goSearchSkill(quickSkill)}
					>
						Skill: {quickSkill}
					</button>
					{userLocation && (
						<button
							type='button'
							className='underline text-sky-300 font-semibold'
							onClick={() => goSearchLocation(userLocation)}
						>
							Proximité: {userLocation}
						</button>
					)}
					<button
						type='button'
						className='btn btn-xs btn-ghost text-slate-300 px-1'
						onClick={dismissIdleSuggestion}
					>
						✕
					</button>
				</div>
			);
		}

		if (mode === "Standard") {
			return (
				<div
					data-idle-popup='true'
					className={`fixed ${posClass} z-40 bg-white text-slate-900 border border-blue-300 rounded-xl p-3 shadow-2xl max-w-sm`}
				>
					<div className='flex items-center justify-between gap-2 mb-1.5'>
						<strong className='text-xs text-blue-800'>
							🔍 Besoin d&apos;une idée de recherche ? (Inactif {ctx.user.idle_s} s)
						</strong>
						<button type='button' className='btn btn-xs btn-ghost px-1' onClick={dismissIdleSuggestion}>
							✕
						</button>
					</div>
					<div className='flex flex-wrap gap-1.5'>
						{primarySkill ? (
							<button
								type='button'
								className='btn btn-xs btn-primary'
								onClick={() => goSearchSkill(primarySkill)}
							>
								🎯 Pairs « {primarySkill} »
							</button>
						) : (
							<button type='button' className='btn btn-xs btn-outline' onClick={goCustomizeProfile}>
								✏️ Ajouter une compétence ({completeness}%)
							</button>
						)}
						{userLocation && (
							<button
								type='button'
								className='btn btn-xs btn-outline'
								onClick={() => goSearchLocation(userLocation)}
							>
								📍 Proximité ({userLocation})
							</button>
						)}
						<button
							type='button'
							className='btn btn-xs btn-ghost'
							onClick={() => goSearchTopic("SkillSwap")}
						>
							🔎 Posts « SkillSwap »
						</button>
					</div>
				</div>
			);
		}

		return (
			<div
				data-idle-popup='true'
				className={`fixed ${posClass} z-40 bg-white text-slate-900 border-2 border-teal-500 rounded-xl p-4 shadow-2xl max-w-md`}
			>
				<div className='flex items-center justify-between gap-2 mb-2'>
					<strong className='text-sm text-teal-800'>
						🔍 Besoin d&apos;aide pour rechercher ? (Inactif {ctx.user.idle_s} s)
					</strong>
					<button type='button' className='btn btn-xs btn-ghost' onClick={dismissIdleSuggestion}>
						Ignorer ✕
					</button>
				</div>
				<p className='text-xs text-slate-600 mb-3'>
					{incomplete
						? `Votre profil est complété à ${completeness}%. Voici des recherches adaptées pour trouver des pairs ou enrichir votre profil :`
						: "Vous êtes en Mode Novice. Voici des recherches rapides adaptées à votre profil :"}
				</p>
				<div className='grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs'>
					{primarySkill ? (
						<button
							type='button'
							className='btn btn-xs btn-primary justify-start text-left h-auto py-2'
							onClick={() => goSearchSkill(primarySkill)}
						>
							<span>
								<strong>1. Pairs partageant « {primarySkill} »</strong>
								<br />
								<span className='font-normal text-blue-100'>Basé sur votre compétence</span>
							</span>
						</button>
					) : (
						<button
							type='button'
							className='btn btn-xs btn-primary justify-start text-left h-auto py-2'
							onClick={goCustomizeProfile}
						>
							<span>
								<strong>1. Ajouter une compétence</strong>
								<br />
								<span className='font-normal text-blue-100'>Active la recherche par compétence</span>
							</span>
						</button>
					)}

					{userLocation ? (
						<button
							type='button'
							className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
							onClick={() => goSearchLocation(userLocation)}
						>
							<span>
								<strong>2. Membres à proximité</strong>
								<br />
								<span className='font-normal text-slate-500'>Localisés à {userLocation}</span>
							</span>
						</button>
					) : (
						<button
							type='button'
							className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
							onClick={goConnectPeople}
						>
							<span>
								<strong>2. Découvrir le réseau</strong>
								<br />
								<span className='font-normal text-slate-500'>Explorer des profils suggérés</span>
							</span>
						</button>
					)}

					<button
						type='button'
						className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
						onClick={() => goSearchTopic("SkillSwap")}
					>
						<span>
							<strong>3. Explorer les publications</strong>
							<br />
							<span className='font-normal text-slate-500'>Rechercher « SkillSwap »</span>
						</span>
					</button>

					{incomplete ? (
						<button
							type='button'
							className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
							onClick={goCustomizeProfile}
						>
							<span>
								<strong>4. Compléter mon profil</strong>
								<br />
								<span className='font-normal text-slate-500'>Actuel : {completeness}%</span>
							</span>
						</button>
					) : (
						<button
							type='button'
							className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
							onClick={() => goSearchTopic("React")}
						>
							<span>
								<strong>4. Explorer un sujet</strong>
								<br />
								<span className='font-normal text-slate-500'>Rechercher « React »</span>
							</span>
						</button>
					)}
				</div>
			</div>
		);
	}

	// Niveau EXPERT : pilule flottante discrète et rapide
	if (mode === "Expert") {
		return (
			<div data-idle-popup='true' className={`fixed ${posClass} z-40 bg-slate-900 text-white border border-sky-400 rounded-full px-4 py-2 shadow-xl flex items-center gap-3 text-xs`}>
				<span>💡 Inactif {ctx.user.idle_s} s —</span>
				<button type='button' className='underline text-sky-300 font-semibold' onClick={goCreatePost}>
					{hasPosted ? "Créer un post" : "Créer mon 1er post"}
				</button>
				<button
					type='button'
					className='underline text-sky-300 font-semibold'
					onClick={() => {
						dismissIdleSuggestion();
						setPaletteOpen(true);
					}}
				>
					Ctrl+K
				</button>
				<button type='button' className='btn btn-xs btn-ghost text-slate-300 px-1' onClick={dismissIdleSuggestion}>
					✕
				</button>
			</div>
		);
	}

	// Niveau STANDARD : pop-up compact à 2 suggestions ciblées
	if (mode === "Standard") {
		return (
			<div data-idle-popup='true' className={`fixed ${posClass} z-40 bg-white text-slate-900 border border-blue-300 rounded-xl p-3 shadow-2xl max-w-sm`}>
				<div className='flex items-center justify-between gap-2 mb-1.5'>
					<strong className='text-xs text-blue-800'>
						💡 Besoin d&apos;une suggestion ? (Inactif {ctx.user.idle_s} s)
					</strong>
					<button type='button' className='btn btn-xs btn-ghost px-1' onClick={dismissIdleSuggestion}>
						✕
					</button>
				</div>
				<div className='flex flex-wrap gap-1.5'>
					{incomplete ? (
						<button type='button' className='btn btn-xs btn-outline' onClick={goCustomizeProfile}>
							✏️ Compléter profil ({ctx.user.profile_completeness}%)
						</button>
					) : (
						<button type='button' className='btn btn-xs btn-outline' onClick={goConnectPeople}>
							👥 Connecter avec des profils
						</button>
					)}
					<button type='button' className='btn btn-xs btn-primary' onClick={goCreatePost}>
						{hasPosted ? "✍️ Créer un post" : "✍️ Créer mon 1er post"}
					</button>
					<button type='button' className='btn btn-xs btn-ghost' onClick={goInteractPost}>
						👍 Interagir sur le fil
					</button>
				</div>
			</div>
		);
	}

	// Niveau NOVICE : pop-up détaillé et rassurant avec explications
	return (
		<div data-idle-popup='true' className={`fixed ${posClass} z-40 bg-white text-slate-900 border-2 border-teal-500 rounded-xl p-4 shadow-2xl max-w-md`}>
			<div className='flex items-center justify-between gap-2 mb-2'>
				<strong className='text-sm text-teal-800'>
					👋 Que souhaitez-vous faire ensuite ? (Inactif {ctx.user.idle_s} s)
				</strong>
				<button type='button' className='btn btn-xs btn-ghost' onClick={dismissIdleSuggestion}>
					Ignorer ✕
				</button>
			</div>
			<p className='text-xs text-slate-600 mb-3'>
				Vous êtes en <strong>Mode Novice</strong>. Voici les 4 actions les plus utiles pour démarrer sur
				SkillSwap :
			</p>
			<div className='grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs'>
				<button
					type='button'
					className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
					onClick={goCustomizeProfile}
				>
					<span>
						<strong>1. Personnaliser mon profil</strong>
						<br />
						<span className='font-normal text-slate-500'>
							Actuel : {ctx.user.profile_completeness}% (titre, bio, skills)
						</span>
					</span>
				</button>
				<button
					type='button'
					className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
					onClick={goConnectPeople}
				>
					<span>
						<strong>2. Élargir mon réseau</strong>
						<br />
						<span className='font-normal text-slate-500'>Découvrir et connecter des pairs</span>
					</span>
				</button>
				<button
					type='button'
					className='btn btn-xs btn-primary justify-start text-left h-auto py-2'
					onClick={goCreatePost}
				>
					<span>
						<strong>{hasPosted ? "3. Créer un post" : "3. Créer mon 1er post"}</strong>
						<br />
						<span className='font-normal text-blue-100'>
							{hasPosted ? "Partager une actualité avec votre réseau" : "Pré-rempli avec un modèle pro"}
						</span>
					</span>
				</button>
				<button
					type='button'
					className='btn btn-xs btn-outline justify-start text-left h-auto py-2'
					onClick={goInteractPost}
				>
					<span>
						<strong>4. Interagir avec un post</strong>
						<br />
						<span className='font-normal text-slate-500'>Aimer ou commenter dans le fil</span>
					</span>
				</button>
			</div>
		</div>
	);
};

export default IdleSuggestionPopup;
