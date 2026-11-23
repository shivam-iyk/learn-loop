import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware";
import {
  deleteBankAccount,
  getBankAccount,
  saveBankAccount,
  updateBankAccount,
} from "../controllers/account.controller";

const router = Router();

router.use(verifyJWT);

router.get("/", getBankAccount);

router.post("/", saveBankAccount);

router.put("/", updateBankAccount);

router.delete("/", deleteBankAccount);

export default router;
