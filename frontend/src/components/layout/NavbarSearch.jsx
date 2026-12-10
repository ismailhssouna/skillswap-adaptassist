import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, FileText, Users, Sparkles, MapPin } from "lucide-react";
import { axiosInstance } from "../../lib/axios";
import { useAdaptive } from "../../adaptive/AdaptiveContext";
import { getPrimarySkill, getUserLocation, getCommonSkills } from "../../adaptive/searchProfileHelper";

const NOVICE_CHIPS = ["React", "Node", "Python", "SkillSwap"];

const NavbarSearch = () => {
	const [query, setQuery] = useState("");
	const [debouncedQuery, setDebouncedQuery] = useState("");
	const [open, setOpen] = useState(false);

	const containerRef = useRef(null);
	const inputRef = useRef(null);
	const navigate = useNavigate();
	const adaptive = useAdaptive();
	const mode = adaptive?.ctx?.user?.mode_actuel || "Standard";
	const authUser = adaptive?.authUser;
	const setSearchFocused = adaptive?.setSearchFocused;
	const primarySkill = getPrimarySkill(authUser);
	const userLocation = getUserLocation(authUser);

	useEffect(() => {
		setSearchFocused?.(open);
	}, [open, setSearchFocused]);

	useEffect(() => {
		return () => {
			setSearchFocused?.(false);
		};
	}, [setSearchFocused]);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setDebouncedQuery(query.trim());
		}, 250);
		return () => window.clearTimeout(timer);
	}, [query]);

	useEffect(() => {
		function handleClickOutside(e) {
			if (e.target?.closest?.('[data-idle-popup="true"]')) return;
			if (containerRef.current && !containerRef.current.contains(e.target)) {
				setOpen(false);
			}
		}
		function handleKeyDown(e) {
			if (e.key === "Escape") {
				setOpen(false);
				inputRef.current?.blur();
				return;
			}
			const tag = document.activeElement?.tagName?.toLowerCase();
			const isTyping = tag === "input" || tag === "textarea" || tag === "select";
			if (e.key === "/" && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
				e.preventDefault();
				inputRef.current?.focus();
				setOpen(true);
			}
		}
		document.addEventListener("mousedown", handleClickOutside);
		window.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	const { data, isFetching } = useQuery({
		queryKey: ["search", debouncedQuery],
		queryFn: async () => {
			const res = await axiosInstance.get(`/users/search?q=${encodeURIComponent(debouncedQuery)}`);
			return res.data;
		},
		enabled: debouncedQuery.length > 0,
	});

	const users = data?.users || [];
	const posts = data?.posts || [];
	const hasQuery = debouncedQuery.length > 0;
	const totalResults = users.length + posts.length;

	const placeholder =
		mode === "Novice"
			? "Rechercher un profil, une compétence ou un post..."
			: mode === "Expert"
			? "Rechercher (/ pour focus)..."
			: "Rechercher (profils, compétences, posts)...";

	function handleSubmit(e) {
		e.preventDefault();
		const trimmed = query.trim();
		setOpen(false);
		navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
	}

	function handleSelectChip(chip) {
		setQuery(chip);
		setDebouncedQuery(chip);
		setOpen(true);
		inputRef.current?.focus();
	}

	const showDropdown = open;

	return (
		<div ref={containerRef} className='relative flex-1 max-w-md'>
			<form onSubmit={handleSubmit} className='flex items-center bg-white/95 text-slate-900 rounded-lg px-2.5 py-1 shadow-sm border border-black/10'>
				<Search size={16} className='text-slate-500 shrink-0 mr-2' />
				<input
					ref={inputRef}
					type='text'
					value={query}
					onFocus={() => setOpen(true)}
					onChange={(e) => {
						setQuery(e.target.value);
						setOpen(true);
					}}
					placeholder={placeholder}
					aria-label='Rechercher sur SkillSwap'
					className='w-full bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none'
				/>
				{query && (
					<button
						type='button'
						aria-label='Effacer la recherche'
						className='text-slate-400 hover:text-slate-700 p-0.5'
						onClick={() => {
							setQuery("");
							setDebouncedQuery("");
							inputRef.current?.focus();
						}}
					>
						<X size={14} />
					</button>
				)}
			</form>

			{showDropdown && (
				<div className='absolute left-0 right-0 mt-1.5 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden max-h-96 overflow-y-auto'>
					{!hasQuery && (
						<div className='p-3 space-y-2.5'>
							<div>
								<div className='text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1'>
									<Sparkles size={13} className='text-blue-600' /> ✨ Pour votre profil
								</div>
								<div className='flex flex-col gap-1.5'>
									{primarySkill ? (
										<button
											type='button'
											className='btn btn-xs btn-outline justify-start text-left h-auto py-1.5'
											onClick={() => {
												setQuery(primarySkill);
												setOpen(false);
												navigate(`/search?q=${encodeURIComponent(primarySkill)}&filter=skill`);
											}}
										>
											🎯 Pairs partageant vos compétences ({primarySkill})
										</button>
									) : (
										<button
											type='button'
											className='btn btn-xs btn-outline justify-start text-left h-auto py-1.5'
											onClick={() => {
												setOpen(false);
												navigate(`/profile/${authUser?.username}`);
											}}
										>
											✨ Ajouter une compétence sur mon profil
										</button>
									)}

									{userLocation && (
										<button
											type='button'
											className='btn btn-xs btn-outline justify-start text-left h-auto py-1.5'
											onClick={() => {
												setQuery(userLocation);
												setOpen(false);
												navigate(`/search?q=${encodeURIComponent(userLocation)}&filter=location`);
											}}
										>
											<MapPin size={12} className='shrink-0' /> 📍 Membres à proximité ({userLocation})
										</button>
									)}
								</div>
							</div>

							{mode === "Novice" && (
								<div className='pt-2 border-t border-slate-100'>
									<div className='text-xs font-semibold text-slate-600 mb-2'>
										💡 Suggestions rapides :
									</div>
									<div className='flex flex-wrap gap-1.5'>
										{NOVICE_CHIPS.map((chip) => (
											<button
												key={chip}
												type='button'
												className='btn btn-xs btn-outline'
												onClick={() => handleSelectChip(chip)}
											>
												{chip}
											</button>
										))}
									</div>
								</div>
							)}
						</div>
					)}

					{hasQuery && isFetching && (
						<div className='p-3 text-xs text-slate-500'>Recherche en cours...</div>
					)}

					{hasQuery && !isFetching && totalResults === 0 && (
						<div className='p-3 text-xs text-slate-500'>
							Aucun résultat trouvé pour « {debouncedQuery} ».
						</div>
					)}

					{hasQuery && !isFetching && users.length > 0 && (
						<div className='border-b border-slate-100'>
							<div className='px-3 py-1.5 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5'>
								<Users size={12} /> Profils ({users.length})
							</div>
							{users.slice(0, 4).map((u) => {
								const commonSkills = getCommonSkills(authUser, u);
								const commonLower = new Set(commonSkills.map((s) => s.trim().toLowerCase()));
								return (
									<Link
										key={u._id}
										to={`/profile/${u.username}`}
										onClick={() => setOpen(false)}
										className='flex items-center gap-2.5 px-3 py-2 hover:bg-blue-50 transition-colors'
									>
										<img
											src={u.profilePicture || "/avatar.png"}
											alt={u.name}
											className='size-8 rounded-full object-cover shrink-0'
										/>
										<div className='min-w-0 flex-1'>
											<div className='flex items-center gap-1.5 flex-wrap'>
												<span className='text-xs font-semibold text-slate-900 truncate'>{u.name}</span>
												{commonSkills.length > 0 && (
													<span className='text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium shrink-0'>
														✨ Compétence en commun
													</span>
												)}
											</div>
											<div className='text-[11px] text-slate-500 truncate'>
												@{u.username} • {u.headline}
											</div>
											{Array.isArray(u.skills) && u.skills.length > 0 && (
												<div className='flex flex-wrap gap-1 mt-0.5'>
													{u.skills.slice(0, 3).map((skill) => {
														const isCommon = commonLower.has(skill.trim().toLowerCase());
														return (
															<span
																key={skill}
																className={`text-[10px] px-1.5 py-0.2 rounded ${
																	isCommon
																		? "bg-emerald-100 text-emerald-800 font-medium"
																		: "bg-slate-100 text-slate-700"
																}`}
															>
																{skill}
															</span>
														);
													})}
												</div>
											)}
										</div>
									</Link>
								);
							})}
						</div>
					)}

					{hasQuery && !isFetching && posts.length > 0 && (
						<div>
							<div className='px-3 py-1.5 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5'>
								<FileText size={12} /> Publications ({posts.length})
							</div>
							{posts.slice(0, 4).map((p) => (
								<Link
									key={p._id}
									to={`/post/${p._id}`}
									onClick={() => setOpen(false)}
									className='block px-3 py-2 hover:bg-blue-50 transition-colors border-t border-slate-50'
								>
									<div className='text-[11px] font-semibold text-slate-800'>
										{p.author?.name || "Utilisateur"}
									</div>
									<div className='text-xs text-slate-600 line-clamp-2'>{p.content}</div>
								</Link>
							))}
						</div>
					)}

					{hasQuery && (
						<button
							type='button'
							onClick={handleSubmit}
							className='w-full text-left px-3 py-2 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-blue-700 border-t border-slate-200'
						>
							Voir tous les résultats pour « {debouncedQuery} » →
						</button>
					)}
				</div>
			)}
		</div>
	);
};

export default NavbarSearch;
