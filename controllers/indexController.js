import bcrypt from "bcryptjs";
import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";
import { validationResult, matchedData } from "express-validator";
import { prisma } from "../lib/prisma.js";
import { validateRegister } from "../lib/validators.js";
import { getFolderData } from "../lib/helpers.js";

async function getHome(req, res) {
  const loginMessage = req.session.messages?.[0];
  const confirmMessage = req.session.confirmMessage;

  const dashboardModals = {
    uploadFilePath: "/files/upload",
    openUploadFileModal: false,
    newFolderPath: "/folders/new",
    openNewFolderModal: false,
  };

  delete req.session.messages;
  delete req.session.confirmMessage;

  if (req.user) {
    const { id } = req.user;
    const folder = await getFolderData(id, null, null);

    return res.render("index", {
      confirmMessage: confirmMessage,
      loginMessage: loginMessage,
      folder: folder,
      dashboardModals: dashboardModals,
      errors: null,
    });
  }

  res.render("index", {
    folder: null,
    confirmMessage: confirmMessage,
    loginMessage: loginMessage,
    errors: null,
    dashboardModals: dashboardModals,
  });
}

function getRegisterForm(req, res) {
  res.render("registerForm", {
    firstname: "",
    lastname: "",
    username: "",
    errors: null,
  });
}

const postRegisterForm = [
  validateRegister,
  async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const values = matchedData(req);

      return res.status(400).render("registerForm", {
        firstname: values.firstname,
        lastname: values.lastname,
        username: values.username,
        errors: errors.array(),
      });
    }

    try {
      const { firstname, lastname, username, password } = matchedData(req);
      const hashedPassword = await bcrypt.hash(password, 10);

      await prisma.user.create({
        data: {
          firstname: firstname,
          lastname: lastname,
          username: username,
          password: hashedPassword,
        },
      });

      req.session.confirmMessage = "User created successfully.";
      res.redirect("/");
    } catch (error) {
      console.error(error);
      next(error);
    }
  },
];

function getLogOut(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    req.session.confirmMessage = "User logged out";
    res.redirect("/");
  });
}

function getInvalid(req, res) {
  throw new CustomNotFoundError("Page Not Found");
}

export { getHome, getRegisterForm, postRegisterForm, getInvalid, getLogOut };
