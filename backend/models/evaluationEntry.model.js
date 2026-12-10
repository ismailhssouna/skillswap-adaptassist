import mongoose from "mongoose";

const evaluationEntrySchema = new mongoose.Schema(
	{
		scenario: { type: String, required: true },
		expected: { type: String, required: true },
		observed: { type: String, required: true },
		limit_note: { type: String, default: "Aucune limite signalée" },
		correction: { type: String, default: "Aucune correction requise" },
		sus_score: { type: Number, default: null },
	},
	{ timestamps: true }
);

const EvaluationEntry = mongoose.model("EvaluationEntry", evaluationEntrySchema);
export default EvaluationEntry;
