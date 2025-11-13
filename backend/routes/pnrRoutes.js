import express from "express";
import { getPNRStatus } from "../controllers/pnrController.js";
import { validatePNR } from "../middleware/validationMiddleware.js";

const router = express.Router();

// Public route - PNR status check
router.get("/:pnr", validatePNR, getPNRStatus);

export default router;

