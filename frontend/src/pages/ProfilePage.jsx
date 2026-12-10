import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../lib/axios";

import ProfileHeader from "../components/ProfileHeader";
import AboutSection from "../components/AboutSection";
import ExperienceSection from "../components/ExperienceSection";
import EducationSection from "../components/EducationSection";
import SkillsSection from "../components/SkillsSection";
import toast from "react-hot-toast";
import { computeProfileCompleteness, useAdaptive } from "../adaptive/AdaptiveContext";

const ProfilePage = () => {
	const { username } = useParams();
	const queryClient = useQueryClient();
	const adaptive = useAdaptive();
	const mode = adaptive?.ctx?.user?.mode_actuel || "Standard";

	const { data: authUser, isLoading } = useQuery({
		queryKey: ["authUser"],
	});

	const { data: userProfile, isLoading: isUserProfileLoading } = useQuery({
		queryKey: ["userProfile", username],
		queryFn: () => axiosInstance.get(`/users/${username}`),
	});

	const { mutate: updateProfile } = useMutation({
		mutationFn: async (updatedData) => {
			await axiosInstance.put("/users/profile", updatedData);
		},
		onSuccess: () => {
			toast.success("Profile updated successfully");
			queryClient.invalidateQueries(["userProfile", username]);
		},
	});

	if (isLoading || isUserProfileLoading) return null;

	const isOwnProfile = authUser.username === userProfile.data.username;
	const userData = isOwnProfile ? authUser : userProfile.data;
	const completeness = computeProfileCompleteness(userData);
	const missingSections = [];
	if (!userData.headline || userData.headline === "SkillSwap User") missingSections.push("Titre (Headline)");
	if (!userData.about) missingSections.push("À propos (About)");
	if (!userData.skills?.length) missingSections.push("Compétences (Skills)");
	if (!userData.experience?.length) missingSections.push("Expérience");
	if (!userData.education?.length) missingSections.push("Formation");

	const handleSave = (updatedData) => {
		updateProfile(updatedData);
	};

	return (
		<div className='max-w-4xl mx-auto p-4'>
			{isOwnProfile && mode === "Novice" && missingSections.length > 0 && (
				<div className='bg-blue-50 border border-blue-200 text-blue-950 rounded-lg p-3 mb-4 text-xs shadow-sm'>
					<div className='flex items-center justify-between mb-1'>
						<strong>📋 Guide Profil Novice — Force du profil : {completeness}%</strong>
					</div>
					<p>
						Un profil complet multiplie vos opportunités d&apos;échange de compétences. Sections
						recommandées à renseigner : <strong>{missingSections.join(" · ")}</strong>.
					</p>
				</div>
			)}
			{isOwnProfile && mode === "Standard" && missingSections.length > 0 && (
				<div className='bg-white/90 border border-slate-200 text-slate-700 rounded-lg px-3 py-2 mb-4 text-xs'>
					💡 Profil à {completeness}% — Pensez à compléter : {missingSections.slice(0, 2).join(", ")}.
				</div>
			)}
			<ProfileHeader userData={userData} isOwnProfile={isOwnProfile} onSave={handleSave} />
			<AboutSection userData={userData} isOwnProfile={isOwnProfile} onSave={handleSave} />
			<ExperienceSection userData={userData} isOwnProfile={isOwnProfile} onSave={handleSave} />
			<EducationSection userData={userData} isOwnProfile={isOwnProfile} onSave={handleSave} />
			<SkillsSection userData={userData} isOwnProfile={isOwnProfile} onSave={handleSave} />
		</div>
	);
};
export default ProfilePage;
