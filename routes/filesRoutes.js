import { Router } from "express";
import multer from "multer";
import * as filesController from "../controllers/filesController.js";

const upload = multer({ dest: "uploads/" });
const filesRouter = Router();

filesRouter.get("/", (req, res) => res.redirect("/"));
filesRouter.post(
  "/upload",
  upload.single("uploaded_file"),
  filesController.postUpload,
);

export { filesRouter };
