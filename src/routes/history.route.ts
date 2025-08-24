import { Router } from "express";
import { getMedicalHistoryByUserId } from "../controllers/history.controller";

const router = Router();

router.get("/:userId", getMedicalHistoryByUserId);

export default router;
