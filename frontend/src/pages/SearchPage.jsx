import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { FileText, MapPin, Search, Sparkles, Users, X } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import { useAdaptive } from "../adaptive/AdaptiveContext";
import { getPrimarySkill, getUserLocation, getCommonSkills } from "../adaptive/searchProfileHelper";
import Sidebar from "../components/Sidebar";
import Post from "../components/Post";

const SearchPage = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const urlQuery = searchParams.get("q") || "";
	const urlFilter = searchParams.get("filter") || "";
	const [inputValue, setInputValue] = useState(urlQuery);
	const [activeTab, setActiveTab] = useState("all"); // 'all' | 'users' | 'posts'

	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const adaptive = useAdaptive();
	const mode = adaptive?.ctx?.user?.mode_actuel || "Standard";
	const primarySkill = getPrimarySkill(authUser);
	const userLocation = getUserLocation(authUser);

	useEffect(() => {
		setInputValue(urlQuery);
	}, [urlQuery]);

	const trimmedQuery = urlQuery.trim();

	const { data, isLoading } = useQuery({
		queryKey: ["searchPage", trimmedQuery, urlFilter],
		queryFn: async () => {
			const filterParam = urlFilter ? `&filter=${encodeURIComponent(urlFilter)}` : "";
			const res = await axiosInstance.get(`/users/search?q=${encodeURIComponent(trimmedQuery)}${filterParam}`);
			return res.data;
		},
		enabled: trimmedQuery.length > 0,
	});

	const users = data?.users || [];
	const posts = data?.posts || [];
	const totalResults = users.length + posts.length;

	function handleSearchSubmit(e) {
		e.preventDefault();
		const trimmed = inputValue.trim();
		setSearchParams(trimmed ? { q: trimmed } : {});
	}

	const showUsers = activeTab === "all" || activeTab === "users";
	const showPosts = activeTab === "all" || activeTab === "posts";

	return (
		<div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
			<div className='hidden lg:block lg:col-span-1'>
				<Sidebar user={authUser} />
			</div>

			<div className='col-span-1 lg:col-span-3 space-y-4'>
				<div className='bg-white rounded-lg shadow p-4 text-slate-900'>
					<h1 className='text-lg font-bold mb-3 flex items-center gap-2'>
						<Search size={20} className='text-blue-600' />
						Recherche sur SkillSwap
					</h1>

					<form onSubmit={handleSearchSubmit} className='flex gap-2 mb-3'>
						<input
							type='text'
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
							placeholder='Nom, @identifiant, compétence, mot-clé dans un post...'
							className='input input-bordered input-sm flex-1 bg-white text-slate-900'
						/>
						<button type='submit' className='btn btn-sm btn-primary'>
							Rechercher
						</button>
					</form>

					<div className='flex flex-wrap items-center gap-2 mb-3'>
						{primarySkill ? (
							<button
								type='button'
								className='btn btn-xs btn-outline'
								onClick={() => setSearchParams({ q: primarySkill, filter: "skill" })}
							>
								<Sparkles size={12} className='text-blue-600' /> 🎯 Pairs partageant vos compétences ({primarySkill})
							</button>
						) : (
							<Link to={`/profile/${authUser?.username}`} className='btn btn-xs btn-outline'>
								✨ Ajouter une compétence sur mon profil
							</Link>
						)}

						{userLocation && (
							<button
								type='button'
								className='btn btn-xs btn-outline'
								onClick={() => setSearchParams({ q: userLocation, filter: "location" })}
							>
								<MapPin size={12} className='text-blue-600' /> 📍 Membres à proximité ({userLocation})
							</button>
						)}

						{(urlFilter === "skill" || urlFilter === "location") && trimmedQuery && (
							<span className='inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-medium'>
								{urlFilter === "skill"
									? `🎯 Filtre : Compétence « ${trimmedQuery} »`
									: `📍 Filtre : Proximité « ${trimmedQuery} »`}
								<button
									type='button'
									aria-label='Effacer le filtre'
									className='hover:text-blue-950'
									onClick={() => setSearchParams({ q: trimmedQuery })}
								>
									<X size={12} />
								</button>
							</span>
						)}
					</div>

					{mode === "Novice" ? (
						<div className='bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-xs text-blue-900'>
							💡 <strong>Astuce :</strong> Recherchez un membre par son nom, son identifiant, sa ville, ses
							compétences (ex. React, Python) ou un mot-clé présent dans une publication.
						</div>
					) : (
						<div className='text-xs text-slate-500'>
							{trimmedQuery
								? `${totalResults} résultat(s) pour « ${trimmedQuery} »`
								: "Saisissez un mot-clé pour filtrer les profils et publications."}
						</div>
					)}

					{trimmedQuery && (
						<div className='flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100'>
							<button
								type='button'
								className={`btn btn-xs ${activeTab === "all" ? "btn-primary" : "btn-outline"}`}
								onClick={() => setActiveTab("all")}
							>
								Tout ({totalResults})
							</button>
							<button
								type='button'
								className={`btn btn-xs ${activeTab === "users" ? "btn-primary" : "btn-outline"}`}
								onClick={() => setActiveTab("users")}
							>
								Profils ({users.length})
							</button>
							<button
								type='button'
								className={`btn btn-xs ${activeTab === "posts" ? "btn-primary" : "btn-outline"}`}
								onClick={() => setActiveTab("posts")}
							>
								Publications ({posts.length})
							</button>
						</div>
					)}
				</div>

				{!trimmedQuery && (
					<div className='bg-white rounded-lg shadow p-8 text-center text-slate-600'>
						<Search size={48} className='mx-auto text-blue-500 mb-3' />
						<h2 className='text-lg font-semibold text-slate-800 mb-1'>Que recherchez-vous ?</h2>
						<p className='text-sm'>
							Trouvez des membres, des compétences ou des publications dans votre réseau SkillSwap.
						</p>
					</div>
				)}

				{trimmedQuery && isLoading && (
					<div className='bg-white rounded-lg shadow p-6 text-center text-sm text-slate-500'>
						Chargement des résultats...
					</div>
				)}

				{trimmedQuery && !isLoading && totalResults === 0 && (
					<div className='bg-white rounded-lg shadow p-8 text-center text-slate-600'>
						<Search size={44} className='mx-auto text-slate-400 mb-3' />
						<h2 className='text-lg font-semibold text-slate-800 mb-1'>Aucun résultat trouvé</h2>
						<p className='text-sm'>
							Aucun profil ni publication ne correspond à « {trimmedQuery} ». Essayez un autre terme.
						</p>
					</div>
				)}

				{trimmedQuery && !isLoading && showUsers && users.length > 0 && (
					<div className='bg-white rounded-lg shadow p-4 text-slate-900'>
						<h2 className='font-semibold text-sm mb-3 flex items-center gap-2 text-slate-800'>
							<Users size={16} className='text-blue-600' /> Profils ({users.length})
						</h2>
						<div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
							{users.map((user) => {
								const commonSkills = getCommonSkills(authUser, user);
								const commonLower = new Set(commonSkills.map((s) => s.trim().toLowerCase()));
								return (
									<Link
										key={user._id}
										to={`/profile/${user.username}`}
										className='flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors'
									>
										<img
											src={user.profilePicture || "/avatar.png"}
											alt={user.name}
											className='size-12 rounded-full object-cover shrink-0'
										/>
										<div className='min-w-0 flex-1'>
											<div className='flex items-center gap-2 flex-wrap'>
												<div className='font-semibold text-sm text-slate-900 truncate'>{user.name}</div>
												{commonSkills.length > 0 && (
													<span className='text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium shrink-0'>
														✨ Compétence en commun
													</span>
												)}
											</div>
											<div className='text-xs text-slate-500 truncate'>@{user.username}</div>
											<div className='text-xs text-slate-700 mt-0.5 line-clamp-1'>{user.headline}</div>
											{user.location && (
												<div className='text-[11px] text-slate-500 flex items-center gap-1 mt-1'>
													<MapPin size={11} /> {user.location}
												</div>
											)}
											{Array.isArray(user.skills) && user.skills.length > 0 && (
												<div className='flex flex-wrap gap-1 mt-2'>
													{user.skills.slice(0, 4).map((skill) => {
														const isCommon = commonLower.has(skill.trim().toLowerCase());
														return (
															<span
																key={skill}
																className={`text-[11px] px-2 py-0.5 rounded-full ${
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
					</div>
				)}

				{trimmedQuery && !isLoading && showPosts && posts.length > 0 && (
					<div className='space-y-4'>
						<div className='bg-white rounded-lg shadow px-4 py-3 text-slate-900'>
							<h2 className='font-semibold text-sm flex items-center gap-2 text-slate-800'>
								<FileText size={16} className='text-blue-600' /> Publications ({posts.length})
							</h2>
						</div>
						{posts.map((post) => (
							<Post key={post._id} post={post} />
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default SearchPage;
