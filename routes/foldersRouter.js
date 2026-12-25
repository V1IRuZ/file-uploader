import { Router } from "express";
import * as foldersController from "../controllers/foldersController.js";
import * as filesController from "../controllers/filesController.js";
import { requireFolderOwnership } from "../middleware/requireFolderOwnership.js";
import { validateFolderId } from "../middleware/validateFolderId.js";
import upload from "../lib/multer.js";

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
foldersRouter.post(
  "/:folderId/upload",
  validateFolderId,
  requireFolderOwnership,
  upload.single("uploaded_file"),
  filesController.postUpload,
);
foldersRouter.get(
  "/:folderId/share",
  validateFolderId,
  requireFolderOwnership,
  foldersController.getShareFolder,
);

export { foldersRouter };
