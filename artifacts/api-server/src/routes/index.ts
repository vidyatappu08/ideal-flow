import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import historyRouter from "./history";
import integrationsRouter from "./integrations";
import settingsRouter from "./settings";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contentRouter);
router.use(historyRouter);
router.use(integrationsRouter);
router.use(settingsRouter);
router.use(dashboardRouter);

export default router;
