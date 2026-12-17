var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, canEdit } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const id = Number(req.body.id);
  const state = req.body.state;
  try {
    if (!validId(id) || !["true", "false"].includes(state)) return res.status(400).send("入力が正しくありません");
    const question = await prisma.question.findUnique({ where: { id: id } });
    if (!question) return res.status(404).send("質問が見つかりません");
    if (!canEdit(question, req)) return res.status(403).send("変更権限がありません");
    await prisma.question.update({ where: { id: id }, data: { resolved: state === "true" } });
    res.redirect("/detail?id=" + id);
  } catch (error) { next(error); }
});
module.exports = router;
