function getHome(req, res) {
  const loginMessage = req.session.messages?.[0];

  delete req.session.messages;

  res.render("index", { loginMessage: loginMessage });
}

export { getHome };
