import { Router } from "express";
import passport from "passport";
import * as indexController from "../controllers/indexController.js";

const indexRouter = Router();

indexRouter.get("/", indexController.getHome);
indexRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/",
    failureMessage: true,
  }),
);
indexRouter.get("/register", indexController.getRegisterForm);
indexRouter.post("/register", indexController.postRegisterForm);
indexRouter.get("/log-out", indexController.getLogOut);
indexRouter.get("/{*splat}", indexController.getInvalid);

export { indexRouter };
