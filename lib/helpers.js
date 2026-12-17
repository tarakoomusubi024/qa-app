const categories = ["授業", "課外活動", "その他"];

function validId(id) {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}
function validText(value, max) {
  return typeof value === "string" && value.trim() !== "" && value.length <= max;
}
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).send("ログインしてください。<a href='/login'>ログイン</a>");
  }
  next();
}
function canEdit(item, req) {
  return item.userId !== null && item.userId === req.session.userId;
}
module.exports = { categories, validId, validText, requireLogin, canEdit };
