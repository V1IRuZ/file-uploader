import { body, param } from "express-validator";
import { prisma } from "./prisma.js";

const validateRegister = [
  body("firstname")
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage("The first name must be 2–30 characters long"),
  body("lastname")
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage("The last name must be 2–30 characters long"),
  body("username")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("The username must be 3–50 characters long")
    .custom(async (username) => {
      const user = await prisma.user.findUnique({
        where: { username: username },
      });

      if (user) {
        throw new Error("Username is already taken.");
      }

      return true;
    }),
  body("password")
    .isLength({ min: 8, max: 100 })
    .withMessage("The password must be 8–100 characters long"),
  body("passwordConfirm")
    .custom((value, { req }) => {
      return value === req.body.password;
    })
    .withMessage("Passwords do not match."),
];

const validateFolderName = body("folder")
  .trim()
  .isLength({ min: 1, max: 50 })
  .withMessage("The folder name must be 1–50 characters long");

const validateFolderParam = param("folderId")
  .isInt({ min: 1 })
  .withMessage("Request not allowed");

const validateFileParam = param("fileId")
  .isInt({ min: 1 })
  .withMessage("Request not allowed");

export {
  validateRegister,
  validateFolderName,
  validateFolderParam,
  validateFileParam,
};
