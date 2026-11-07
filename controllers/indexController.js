import { CustomNotFoundError } from "../errors/CustomNotFoundError.js";

function getHome(req, res) {
  const loginMessage = req.session.messages?.[0];

  delete req.session.messages;

  res.render("index", { loginMessage: loginMessage });
}

function getLogOut(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    res.redirect("/");
  });
}

function getInvalid(req, res) {
  throw new CustomNotFoundError("Page Not Found");
}

export { getHome, getInvalid, getLogOut };
