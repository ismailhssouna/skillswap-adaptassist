import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
		},
		username: { type: String, required: true, unique: true },
		email: { type: String, required: true, unique: true },
		password: { type: String, required: true },
		profilePicture: {
			type: String,
			default: "",
		},
		bannerImg: {
			type: String,
			default: "",
		},
		headline: {
			type: String,
			default: "SkillSwap User",
		},
		location: {
			type: String,
			default: "Earth",
		},
		about: {
			type: String,
			default: "",
		},
		skills: [String],
		experience: [
			{
				title: String,
				company: String,
				startDate: Date,
				endDate: Date,
				description: String,
			},
		],
		education: [
			{
				school: String,
				fieldOfStudy: String,
				startYear: Number,
				endYear: Number,
			},
		],
		connections: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "User",
			},
		],
		adaptiveProfile: {
			niveau_declare: { type: String, default: "novice" },
			mode_actuel: { type: String, default: "Novice" },
			sessions_reussies: { type: Number, default: 0 },
			score_expertise: { type: Number, default: 15 },
			usage_raccourcis: { type: Number, default: 0 },
			verrou_mode: { type: Boolean, default: false },
			refus_expert_permanent: { type: Boolean, default: false },
			cooldown_sessions: { type: Number, default: 0 },
			sortie_vocale: { type: Boolean, default: true },
			cube_app: { type: Number, default: 1 },
			cube_it: { type: Number, default: 1 },
			cube_domain: { type: Number, default: 1 },
		},
	},
	{ timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
