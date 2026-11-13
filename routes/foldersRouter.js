import { Router } from "express";
import * as foldersController from "../controllers/foldersController.js";

const foldersRouter = Router();

foldersRouter.get("/", (req, res) => res.redirect("/"));
foldersRouter.post("/new", foldersController.postCreateFolder);

export { foldersRouter };
