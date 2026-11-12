import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireUnregistered } from "../middleware/requireUnregistered.js";
import passport from "passport";
import multer from "multer";
import * as indexController from "../controllers/indexController.js";

const upload = multer({ dest: "uploads/" });

const indexRouter = Router();

indexRouter.get("/", indexController.getHome);
indexRouter.post(
  "/log-in",
  requireUnregistered,
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/",
    failureMessage: true,
  }),
);
indexRouter.get(
  "/register",
  requireUnregistered,
  indexController.getRegisterForm,
);
indexRouter.post(
  "/register",
  requireUnregistered,
  indexController.postRegisterForm,
);
indexRouter.post(
  "/upload",
  upload.single("uploaded_file"),
  indexController.postUpload,
);
indexRouter.get("/log-out", requireAuth, indexController.getLogOut);
indexRouter.get("/{*splat}", indexController.getInvalid);

export { indexRouter };
