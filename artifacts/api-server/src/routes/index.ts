import { Router, type IRouter } from "express";
import healthRouter from "./health";
import missionControlRouter from "./missionControl";
import vendorsRouter from "./vendors";
import invoicesRouter from "./invoices";
import casesRouter from "./cases";
import actionsRouter from "./actions";
import approvalsRouter from "./approvals";
import alertsRouter from "./alerts";
import knowledgeGraphRouter from "./knowledgeGraph";
import reportsRouter from "./reports";
import uploadsRouter from "./uploads";
import reconciliationRouter from "./reconciliation";
import copilotRouter from "./copilot";

const router: IRouter = Router();

router.use(healthRouter);
router.use(missionControlRouter);
router.use(vendorsRouter);
router.use(invoicesRouter);
router.use(casesRouter);
router.use(actionsRouter);
router.use(approvalsRouter);
router.use(alertsRouter);
router.use(knowledgeGraphRouter);
router.use(reportsRouter);
router.use(uploadsRouter);
router.use(reconciliationRouter);
router.use(copilotRouter);

export default router;
