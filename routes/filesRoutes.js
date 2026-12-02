import { Router } from "express";
import upload from "../lib/multer.js";
import * as filesController from "../controllers/filesController.js";
import { validateFileId } from "../middleware/validateFileId.js";
import { requireFileOwnership } from "../middleware/requireFileOwnership.js";

const filesRouter = Router();

filesRouter.get("/", (req, res) => res.redirect("/"));
filesRouter.post(
  "/upload",
  upload.single("uploaded_file"),
  filesController.postUpload,
);
filesRouter.get(
  "/:fileId",
  validateFileId,
  requireFileOwnership,
  filesController.getFile,
);
filesRouter.post(
  "/:fileId/delete",
  validateFileId,
  requireFileOwnership,
  filesController.postDeleteFile,
);

export { filesRouter };
