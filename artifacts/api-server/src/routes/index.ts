import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import productsRouter from "./products";
import dealsRouter from "./deals";
import settlementsRouter from "./settlements";
import dashboardRouter from "./dashboard";
import activitiesRouter from "./activities";
import ordersRouter from "./orders";
import reviewsRouter from "./reviews";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(productsRouter);
router.use(dealsRouter);
router.use(settlementsRouter);
router.use(dashboardRouter);
router.use(activitiesRouter);
router.use(ordersRouter);
router.use(reviewsRouter);

export default router;
