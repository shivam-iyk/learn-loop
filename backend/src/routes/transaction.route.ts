import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware";
import {
  getInstructorTransactions,
  getPayouts,
  initiatePayment,
  requestPayout,
  verifyPayment,
} from "../controllers/transaction.controller";

const router = Router();

router.use(verifyJWT);

router.get("/instructor", getInstructorTransactions);

router.get("/payouts", getPayouts);

router.post("/initiate/:courseId", initiatePayment);

router.post("/verify", verifyPayment);

router.post("/payout", requestPayout);

export default router;
