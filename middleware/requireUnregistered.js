function requireUnregistered(req, res, next) {
  if (req.user) {
    return res.redirect("/");
  }

  next();
}

export { requireUnregistered };
