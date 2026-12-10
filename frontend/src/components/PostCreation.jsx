import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Image, Loader } from "lucide-react";
import { useAdaptive } from "../adaptive/AdaptiveContext";

const NOVICE_POST_TEMPLATES = [
	{
		label: "Partager une compétence",
		text: "💡 Je développe actuellement mes compétences en React & Node.js sur SkillSwap ! Ouvert(e) à tout échange de connaissances.",
	},
	{
		label: "Chercher un mentor / binôme",
		text: "🤝 Je recherche un binôme ou des conseils en conception d'IHM et génie logiciel pour progresser sur mon projet.",
	},
];

const PostCreation = ({ user }) => {
	const [content, setContent] = useState("");
	const [image, setImage] = useState(null);
	const [imagePreview, setImagePreview] = useState(null);
	const adaptive = useAdaptive();
	const mode = adaptive?.ctx?.user?.mode_actuel || "Standard";

	const queryClient = useQueryClient();

	useEffect(() => {
		if (adaptive?.pendingPostTemplate) {
			setContent(adaptive.pendingPostTemplate);
			adaptive.setPendingPostTemplate("");
		}
	}, [adaptive]);

	const { mutate: createPostMutation, isPending } = useMutation({
		mutationFn: async (postData) => {
			const res = await axiosInstance.post("/posts/create", postData, {
				headers: { "Content-Type": "application/json" },
			});
			return res.data;
		},
		onSuccess: () => {
			resetForm();
			toast.success("Post created successfully");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
			adaptive?.recordActionSuccess(false);
		},
		onError: (err) => {
			toast.error(err.response?.data?.message || "Failed to create post");
		},
	});

	const handlePostCreation = async (usedShortcut = false) => {
		if (!content.trim() || content.trim().length < 5) {
			toast.error("Votre publication doit contenir au moins 5 caractères.");
			return;
		}
		try {
			const postData = { content };
			if (image) postData.image = await readFileAsDataURL(image);

			createPostMutation(postData);
			if (usedShortcut) adaptive?.recordActionSuccess(true);
		} catch (error) {
			console.error("Error in handlePostCreation:", error);
		}
	};

	const resetForm = () => {
		setContent("");
		setImage(null);
		setImagePreview(null);
	};

	const handleImageChange = (e) => {
		const file = e.target.files[0];
		setImage(file);
		if (file) {
			readFileAsDataURL(file).then(setImagePreview);
		} else {
			setImagePreview(null);
		}
	};

	const readFileAsDataURL = (file) => {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => resolve(reader.result);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		});
	};

	return (
		<div className={`bg-secondary rounded-lg shadow mb-4 ${mode === "Expert" ? "p-3" : "p-4"}`}>
			{mode === "Novice" && (
				<div className='mb-3 bg-blue-50 text-blue-900 border border-blue-200 rounded-lg p-2.5 text-xs'>
					<div className='font-semibold mb-1'>
						✍️ Assistant Novice : Rédigez un court message (≥ 5 caractères) ou choisissez un modèle :
					</div>
					<div className='flex flex-wrap gap-2'>
						{NOVICE_POST_TEMPLATES.map((tpl) => (
							<button
								key={tpl.label}
								type='button'
								className='btn btn-xs btn-outline bg-white'
								onClick={() => setContent(tpl.text)}
							>
								+ {tpl.label}
							</button>
						))}
					</div>
				</div>
			)}

			{mode === "Standard" && (
				<div className='mb-2 text-xs text-slate-600 flex items-center justify-between'>
					<span>💡 Astuce : partagez une avancée de projet ou une compétence recherchée.</span>
				</div>
			)}

			<div className='flex space-x-3'>
				<img src={user.profilePicture || "/avatar.png"} alt={user.name} className='size-12 rounded-full' />
				<textarea
					placeholder={
						mode === "Expert"
							? "Publication rapide (Ctrl+Entrée pour publier)..."
							: mode === "Novice"
							? "Décrivez ce que vous souhaitez apprendre ou partager (ex: Recherche binôme React)..."
							: "What's on your mind?"
					}
					className={`w-full p-3 rounded-lg bg-base-100 hover:bg-base-200 focus:bg-base-200 focus:outline-none resize-none transition-colors duration-200 ${
						mode === "Expert" ? "min-h-[60px]" : "min-h-[100px]"
					}`}
					value={content}
					onChange={(e) => setContent(e.target.value)}
					onKeyDown={(e) => {
						if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
							e.preventDefault();
							handlePostCreation(true);
						}
					}}
				/>
			</div>

			{imagePreview && (
				<div className='mt-4'>
					<img src={imagePreview} alt='Selected' className='w-full h-auto rounded-lg' />
				</div>
			)}

			<div className='flex justify-between items-center mt-3'>
				<div className='flex space-x-4 items-center'>
					<label className='flex items-center text-info hover:text-info-dark transition-colors duration-200 cursor-pointer'>
						<Image size={20} className='mr-2' />
						<span>Photo</span>
						<input type='file' accept='image/*' className='hidden' onChange={handleImageChange} />
					</label>
					{mode === "Expert" && <span className='text-xs text-slate-500 hidden sm:inline'>Ctrl+Entrée</span>}
				</div>

				<button
					className='bg-primary text-white rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors duration-200'
					onClick={() => handlePostCreation(false)}
					disabled={isPending}
				>
					{isPending ? <Loader className='size-5 animate-spin' /> : "Share"}
				</button>
			</div>
		</div>
	);
};
export default PostCreation;
