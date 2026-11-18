import { Router } from "express";
import * as foldersController from "../controllers/foldersController.js";
import { requireFolderOwnership } from "../middleware/requireFolderOwnership.js";
import { validateFolderId } from "../middleware/validateFolderId.js";

const foldersRouter = Router();

foldersRouter.get("/", (req, res) => res.redirect("/"));
foldersRouter.post("/new", foldersController.postCreateFolder);
foldersRouter.get(
  "/:folderId",
  validateFolderId,
  requireFolderOwnership,
  foldersController.getFolder,
);
foldersRouter.post(
  "/:folderId/new",
  validateFolderId,
  requireFolderOwnership,
  foldersController.postCreateFolder,
);
foldersRouter.post(
  "/:folderId/edit",
  validateFolderId,
  requireFolderOwnership,
  foldersController.postEditFolder,
);
foldersRouter.post(
  "/:folderId/delete",
  validateFolderId,
  requireFolderOwnership,
  foldersController.postDeleteFolder,
);

export { foldersRouter };
