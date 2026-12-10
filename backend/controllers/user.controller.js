import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import cloudinary from "../lib/cloudinary.js";


export const getSuggestedConnections = async (req, res) => {
	console.log("getSuggestedConnections",req.body)
	try {
		const currentUser = await User.findById(req.user._id).select("connections");

		// find users who are not already connected, and also do not recommend our own profile!
		const suggestedUser = await User.find({
			_id: {
				$ne: req.user._id,
				
				$nin: currentUser.connections,
			},
		})
			.select("name username profilePicture headline")
			.limit(3);

		res.json(suggestedUser);
	} catch (error) {
		console.error("Error in getSuggestedConnections controller:", error);
		res.status(500).json({ message: "Server error" });
	}
};

export const getPublicProfile = async (req, res) => {
	console.log("getPublicProfile",req.body)
	try {
		const user = await User.findOne({ username: req.params.username }).select("-password");

		if (!user) {
			return res.status(404).json({ message: "User not found" });
		}

		res.json(user);
	} catch (error) {
		console.error("Error in getPublicProfile controller:", error);
		res.status(500).json({ message: "Server error" });
	}
};


export const updateProfile = async (req, res) => {
	console.log("updateProfile")
	try {
		const allowedFields = [
			"name",
			"username",
			"headline",
			"about",
			"location",
			"profilePicture",
			"bannerImg",
			"skills",
			"experience",
			"education",
		];

		const updatedData = {};

		for (const field of allowedFields) {
			if (req.body[field]) {
				updatedData[field] = req.body[field];
			}
		}

		if (req.body.profilePicture) {
			const result = await cloudinary.uploader.upload(req.body.profilePicture);
			console.log("pic url",result);
			updatedData.profilePicture = result.secure_url;
		}

		if (req.body.bannerImg) {
			const result = await cloudinary.uploader.upload(req.body.bannerImg);
			updatedData.bannerImg = result.secure_url;
		}

		const user = await User.findByIdAndUpdate(req.user._id, { $set: updatedData }, { new: true }).select(
			"-password"
		);

		res.json(user);
	} catch (error) {
		console.error("Error in updateProfile controller:", error);
		res.status(500).json({ message: "Server error" });
	}
};

export const searchPlatform = async (req, res) => {
	try {
		const q = (req.query.q || "").trim();
		const filter = (req.query.filter || "").trim().toLowerCase();
		if (!q) {
			return res.status(200).json({ users: [], posts: [] });
		}

		const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const regex = new RegExp(escaped, "i");

		if (filter === "skill") {
			const skillRegex = q.length <= 2 ? new RegExp("^" + escaped + "$", "i") : regex;
			const postRegex = q.length <= 2 ? new RegExp("\\b" + escaped + "\\b", "i") : regex;

			const [users, rawPosts] = await Promise.all([
				User.find({
					_id: { $ne: req.user._id },
					skills: { $regex: skillRegex },
				})
					.select("name username profilePicture headline skills location")
					.limit(12),
				Post.find({ content: postRegex })
					.populate("author", "name username profilePicture headline")
					.populate("comments.user", "name profilePicture")
					.sort({ createdAt: -1 })
					.limit(12),
			]);

			const posts = rawPosts.filter((p) => p.author);
			return res.status(200).json({ users, posts });
		}

		if (filter === "location") {
			const users = await User.find({
				_id: { $ne: req.user._id },
				location: { $regex: regex },
			})
				.select("name username profilePicture headline skills location")
				.limit(12);

			return res.status(200).json({ users, posts: [] });
		}

		const [users, rawPosts] = await Promise.all([
			User.find({
				$or: [
					{ name: regex },
					{ username: regex },
					{ headline: regex },
					{ location: regex },
					{ skills: regex },
				],
			})
				.select("name username profilePicture headline skills location")
				.limit(12),
			Post.find({ content: regex })
				.populate("author", "name username profilePicture headline")
				.populate("comments.user", "name profilePicture")
				.sort({ createdAt: -1 })
				.limit(12),
		]);

		const posts = rawPosts.filter((p) => p.author);

		res.status(200).json({ users, posts });
	} catch (error) {
		console.error("Error in searchPlatform controller:", error);
		res.status(500).json({ message: "Server error" });
	}
};
