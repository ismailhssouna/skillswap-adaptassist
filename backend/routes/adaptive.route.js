import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
	addDecisionLog,
	addEvaluation,
	clearDecisionLogs,
	getAdaptiveProfile,
	getContextualHelp,
	getDecisionLogs,
	getEvaluations,
	resetAdaptiveProfile,
	updateAdaptiveProfile,
} from "../controllers/adaptive.controller.js";

const router = express.Router();

router.get("/profile", protectRoute, getAdaptiveProfile);
router.put("/profile", protectRoute, updateAdaptiveProfile);
router.post("/profile/reset", protectRoute, resetAdaptiveProfile);

router.get("/logs", protectRoute, getDecisionLogs);
router.post("/logs", protectRoute, addDecisionLog);
router.delete("/logs", protectRoute, clearDecisionLogs);

router.get("/help/:topic", protectRoute, getContextualHelp);

router.get("/evaluations", protectRoute, getEvaluations);
router.post("/evaluations", protectRoute, addEvaluation);

export default router;
