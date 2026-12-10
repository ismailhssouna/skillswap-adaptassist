import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../../lib/axios";
import { Link } from "react-router-dom";
import { Bell, Home, LogOut, User, Users } from "lucide-react";
import { useAdaptive } from "../../adaptive/AdaptiveContext";
import NavbarSearch from "./NavbarSearch";

const Navbar = () => {
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const queryClient = useQueryClient();
	const adaptive = useAdaptive();

	const { data: notifications } = useQuery({
		queryKey: ["notifications"],
		queryFn: async () => axiosInstance.get("/notifications"),
		enabled: !!authUser,
	});

	const { data: connectionRequests } = useQuery({
		queryKey: ["connectionRequests"],
		queryFn: async () => axiosInstance.get("/connections/requests"),
		enabled: !!authUser,
	});

	const { mutate: logout } = useMutation({
		mutationFn: () => axiosInstance.post("/auth/logout"),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
	});

	const unreadNotificationCount = notifications?.data.filter((notif) => !notif.read).length;
	const unreadConnectionRequestsCount = connectionRequests?.data?.length;

	return (
		<nav className='bg-blue-600 ihm-themed-nav shadow-md sticky top-0 z-10'>
			<div className='max-w-7xl mx-auto px-4'>
				<div className='flex justify-between items-center py-3'>
					<div className='flex items-center space-x-3 flex-1 min-w-[200px] max-w-md mr-2'>
						<Link to='/' className='shrink-0'>
							<img className='h-8 rounded' src='https://res.cloudinary.com/dvrgpnn8j/image/upload/f_auto,q_auto/mstlig0wthdpgtra8rjk' alt='SkillSwap' />
						</Link>
						{authUser && <NavbarSearch />}
					</div>
					<div className='flex items-center gap-2 md:gap-4 flex-wrap'>
						{authUser ? (
							<>
								<Link to={"/"} className='text-neutral flex flex-col items-center'>
									<Home size={20} />
									<span className='text-xs hidden md:block'>Home</span>
								</Link>
								<Link to='/network' className='text-neutral flex flex-col items-center relative'>
									<Users size={20} />
									<span className='text-xs hidden md:block'>My Network</span>
									{unreadConnectionRequestsCount > 0 && (
										<span
											className='absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
										rounded-full size-3 md:size-4 flex items-center justify-center'
										>
											{unreadConnectionRequestsCount}
										</span>
									)}
								</Link>
								<Link to='/notifications' className='text-neutral flex flex-col items-center relative'>
									<Bell size={20} />
									<span className='text-xs hidden md:block'>Notifications</span>
									{unreadNotificationCount > 0 && (
										<span
											className='absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
										rounded-full size-3 md:size-4 flex items-center justify-center'
										>
											{unreadNotificationCount}
										</span>
									)}
								</Link>
								<Link
									to={`/profile/${authUser.username}`}
									className='text-neutral flex flex-col items-center'
								>
									<User size={20} />
									<span className='text-xs hidden md:block'>Me</span>
								</Link>

								{adaptive && (
									<div className='flex items-center gap-1.5 bg-white/95 text-slate-900 px-2.5 py-1 rounded-lg text-xs shadow-sm'>
										<span
											className='badge badge-xs badge-ghost font-semibold flex items-center gap-1'
											title={`Palette : ${adaptive.decisions.palette?.paletteName}`}
										>
											<span
												className='inline-block size-2.5 rounded-full border border-black/20'
												style={{ backgroundColor: adaptive.decisions.palette?.swatches?.accent }}
											/>
											{adaptive.decisions.climateSummary}
										</span>
										<select
											aria-label='Mode expertise IHM'
											className='select select-xs select-bordered bg-white text-slate-900 font-semibold'
											value={adaptive.ctx.user.mode_actuel}
											onChange={(e) => adaptive.setModeManual(e.target.value)}
										>
											<option value='Novice'>Novice</option>
											<option value='Standard'>Standard</option>
											<option value='Expert'>Expert</option>
										</select>
										<button
											type='button'
											className='btn btn-xs btn-ghost px-1'
											onClick={adaptive.toggleLock}
											title='Verrouiller le mode contre les adaptations auto'
										>
											{adaptive.ctx.user.verrou_mode ? "🔒" : "🔓"}
										</button>
										<button
											type='button'
											className='btn btn-xs btn-ghost px-1.5'
											onClick={() => adaptive.setOnboardingOpen(true)}
											title='Calibrer mon niveau'
										>
											🧭
										</button>
										<button
											type='button'
											className={`btn btn-xs ${adaptive.labOpen ? "btn-primary" : "btn-outline"}`}
											onClick={() => adaptive.setLabOpen((o) => !o)}
										>
											🎛️ Labo IHM
										</button>
									</div>
								)}

								<button
									className='flex items-center space-x-1 text-sm text-white hover:text-gray-200'
									onClick={() => logout()}
								>
									<LogOut size={20} />
									<span className='hidden md:inline'>Logout</span>
								</button>
							</>
						) : (
							<>
								<Link to='/login' className='btn btn-ghost'>
									Sign In
								</Link>
								<Link to='/signup' className='btn btn-primary'>
									Join now
								</Link>
							</>
						)}
					</div>
				</div>
			</div>
		</nav>
	);
};
export default Navbar;
