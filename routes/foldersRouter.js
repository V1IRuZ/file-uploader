import { Router } from "express";
import * as foldersController from "../controllers/foldersController.js";
import { requireFolderOwnership } from "../middleware/requireFolderOwnership.js";

const foldersRouter = Router();

foldersRouter.get("/", (req, res) => res.redirect("/"));
foldersRouter.post("/new", foldersController.postCreateFolder);
foldersRouter.get("/:folderId", requireFolderOwnership, foldersController.getFolder);
foldersRouter.post("/:folderId/new", requireFolderOwnership, foldersController.postCreateFolder);

export { foldersRouter };
