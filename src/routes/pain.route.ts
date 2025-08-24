import { Router } from "express";
import {
  createPain,
  listPainByUser,
  getPainDetail,
  addPainEvolution,
  deletePain,
  closePain,
  listPainByStatus,
} from "../controllers/pain.controller";

const router = Router();

router.post("/", createPain);
router.get("/:userId", listPainByUser);
router.get("/status/:userId/:status", listPainByStatus);
router.get("/detail/:painId", getPainDetail);
router.put("/:painId", addPainEvolution);
router.put("/close/:painId", closePain);
router.delete("/:painId", deletePain);

export default router;
