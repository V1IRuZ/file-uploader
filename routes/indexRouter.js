import { Router } from "express";
import passport from "passport";
import { getHome } from "../controllers/indexController.js";

const indexRouter = Router();

indexRouter.get("/", getHome);
indexRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/",
    failureMessage: true,
  }),
);

export { indexRouter };
