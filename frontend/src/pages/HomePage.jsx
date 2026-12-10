import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../lib/axios";
import Sidebar from "../components/Sidebar";
import PostCreation from "../components/PostCreation";
import Post from "../components/Post";
import { Users } from "lucide-react";
import RecommendedUser from "../components/RecommendedUser";
import { Link } from "react-router-dom";
import { computeProfileCompleteness, useAdaptive } from "../adaptive/AdaptiveContext";

const HomePage = () => {
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const adaptive = useAdaptive();
	const mode = adaptive?.ctx?.user?.mode_actuel || "Standard";
	const completeness = computeProfileCompleteness(authUser);

	const { data: recommendedUsers } = useQuery({
		queryKey: ["recommendedUsers"],
		queryFn: async () => {
			const res = await axiosInstance.get("/users/suggestions");
			return res.data;
		},
	});

	const { data: posts } = useQuery({
		queryKey: ["posts"],
		queryFn: async () => {
			const res = await axiosInstance.get("/posts");
			return res.data;
		},
	});

	console.log("posts", posts);

	const hasPosted =
		Array.isArray(posts) &&
		posts.some((p) => (p.author?._id || p.author) === authUser?._id);

	const visiblePosts =
		adaptive?.feedFilter === "mine"
			? posts?.filter((p) => p.author?._id === authUser?._id)
			: posts;

	return (
		<div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
			<div className='hidden lg:block lg:col-span-1'>
				<Sidebar user={authUser} />
			</div>

			<div className='col-span-1 lg:col-span-2 order-first lg:order-none'>
				{mode === "Novice" && (
					<div className='bg-white border border-blue-200 rounded-lg p-4 mb-4 shadow-sm text-slate-900'>
						<div className='flex items-center justify-between mb-2'>
							<strong className='text-sm text-blue-800'>
								🎓 Assistant de démarrage SkillSwap (Mode Novice)
							</strong>
							<span className='badge badge-primary badge-sm'>Profil {completeness}%</span>
						</div>
						<progress className='progress progress-primary w-full mb-2' value={completeness} max='100' />
						<p className='text-xs text-slate-600 mb-2'>
							Complétez votre profil (titre, à propos, compétences), connectez-vous avec vos pairs ou{" "}
							{hasPosted ? "partagez une publication ci-dessous" : "partagez votre première publication ci-dessous"}. Progression :{" "}
							<strong>{adaptive?.ctx?.user?.score_expertise || 15}/100 XP</strong>.
						</p>
						<div className='flex flex-wrap gap-2'>
							<Link to={`/profile/${authUser?.username}`} className='btn btn-xs btn-outline'>
								Compléter mon profil
							</Link>
							<Link to='/network' className='btn btn-xs btn-outline'>
								Découvrir le réseau
							</Link>
							<button
								type='button'
								className='btn btn-xs btn-primary'
								onClick={() => adaptive?.setOnboardingOpen(true)}
							>
								Calibrer mon niveau
							</button>
						</div>
					</div>
				)}

				{mode === "Standard" && (
					<div className='bg-white/90 border border-slate-200 rounded-lg px-3 py-2 mb-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2'>
						<span>
							📌 <strong>Mode Standard :</strong> Profil complété à {completeness}% — utilisez le fil
							pour échanger des compétences.
						</span>
						<span className='text-slate-500'>Score : {adaptive?.ctx?.user?.score_expertise || 45}/100</span>
					</div>
				)}

				{mode === "Expert" && (
					<div className='bg-slate-800 text-white rounded-lg px-3 py-2 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs shadow'>
						<div className='flex items-center gap-2'>
							<span className='font-bold text-sky-300'>⚡ Mode Expert</span>
							<button
								type='button'
								className={`btn btn-xs ${adaptive?.feedFilter === "all" ? "btn-primary" : "btn-ghost"}`}
								onClick={() => adaptive?.setFeedFilter("all")}
							>
								Tous les posts
							</button>
							<button
								type='button'
								className={`btn btn-xs ${adaptive?.feedFilter === "mine" ? "btn-primary" : "btn-ghost"}`}
								onClick={() => adaptive?.setFeedFilter("mine")}
							>
								Mes posts
							</button>
						</div>
						<button
							type='button'
							className='btn btn-xs btn-outline text-white'
							onClick={() => adaptive?.setPaletteOpen(true)}
						>
							⌘ Palette (Ctrl+K)
						</button>
					</div>
				)}

				<PostCreation user={authUser} />

				{visiblePosts?.map((post, idx) => (
					<Post key={post._id} post={post} isHighlighted={idx === 0 && adaptive?.highlightFirstPost} />
				))}

				{visiblePosts?.length === 0 && (
					<div className='bg-white rounded-lg shadow p-8 text-center'>
						<div className='mb-6'>
							<Users size={64} className='mx-auto text-blue-500' />
						</div>
						<h2 className='text-2xl font-bold mb-4 text-gray-800'>No Posts Yet</h2>
						<p className='text-gray-600 mb-6'>Connect with others to start seeing posts in your feed!</p>
					</div>
				)}
			</div>

			{recommendedUsers?.length > 0 && (
				<div className='col-span-1 lg:col-span-1 hidden lg:block'>
					<div className='bg-secondary rounded-lg shadow p-4'>
						<h2 className='font-semibold mb-4'>People you may know</h2>
						{recommendedUsers?.map((user) => (
							<RecommendedUser key={user._id} user={user} />
						))}
					</div>
				</div>
			)}
		</div>
	);
};
export default HomePage;
