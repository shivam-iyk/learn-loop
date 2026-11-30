import { Router } from "express";
import {
  evaluateQuiz,
  getAnswers,
  getAttempt,
  getQuiz,
} from "../controllers/quiz.controller";
import verifyJWT from "../middlewares/auth.middleware";

const router = Router();

router.use(verifyJWT);

router.get("/", getQuiz);

router.get("/answers/:quizId", getAnswers);

router.post("/attempt", evaluateQuiz);

router.get("/:quizId/attempt", getAttempt);

export default router;
