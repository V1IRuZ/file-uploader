import { Router } from "express";
import upload from "../lib/multer.js";
import * as filesController from "../controllers/filesController.js";

const filesRouter = Router();

filesRouter.get("/", (req, res) => res.redirect("/"));
filesRouter.post(
  "/upload",
  upload.single("uploaded_file"),
  filesController.postUpload,
);
filesRouter.get("/:fileId", filesController.getFile);

export { filesRouter };
