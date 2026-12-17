var express = require("express");
var router = express.Router();
router.post("/", function(req, res, next) {
  req.session.destroy(function(error) {
    if (error) return next(error);
    res.clearCookie("connect.sid", { path: "/" });
    res.redirect("/");
  });
});
module.exports = router;
