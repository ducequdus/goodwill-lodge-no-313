import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import lodgeRouter from "./lodge";
import officersRouter from "./officers";
import pastMastersRouter from "./past_masters";
import eventsRouter from "./events";
import galleryRouter from "./gallery";
import outreachRouter from "./outreach";
import inquiriesRouter from "./inquiries";
import contactRouter from "./contact";
import usersRouter from "./users";
import announcementsRouter from "./announcements";
import documentsRouter from "./documents";
import dashboardRouter from "./dashboard";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(lodgeRouter);
router.use(officersRouter);
router.use(pastMastersRouter);
router.use(eventsRouter);
router.use(galleryRouter);
router.use(outreachRouter);
router.use(inquiriesRouter);
router.use(contactRouter);
router.use(usersRouter);
router.use(announcementsRouter);
router.use(documentsRouter);
router.use(dashboardRouter);
router.use(aiRouter);

export default router;
