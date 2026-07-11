const showHomePage = (req, res) => {
  res.render("index", { title: "AI Interview Assistant" });
};

module.exports = { showHomePage };
