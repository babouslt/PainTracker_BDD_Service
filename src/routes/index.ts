import express from "express";
import userRoutes from "./user.route";
import historyRoutes from "./history.route";
import painRoutes from "./pain.route";

const router = express.Router();

router.use("/users", userRoutes);
router.use("/history", historyRoutes);
router.use("/pain", painRoutes);

export default router;
