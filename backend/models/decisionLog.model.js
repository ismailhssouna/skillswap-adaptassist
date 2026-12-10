import mongoose from "mongoose";

const decisionLogSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		timestamp: { type: String, required: true },
		source: { type: String, default: "client" },
		rule_label: { type: String, required: true },
		status: { type: String, required: true },
		qoc: { type: Number, default: 0.95 },
		reason: { type: String, default: "" },
		effect: { type: String, default: "" },
	},
	{ timestamps: true }
);

const DecisionLog = mongoose.model("DecisionLog", decisionLogSchema);
export default DecisionLog;
