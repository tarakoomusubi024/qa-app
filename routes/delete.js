var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, canEdit } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const id = Number(req.body.id);

  try {
    if (!validId(id)) 
        return res.status(400).send("IDが正しくありません");
    const question = await prisma.question.findUnique({ where: { id: id } });
    
    if (!question) return res.status(404).send("質問が見つかりません");
    if (!canEdit(question, req)) return res.status(403).send("削除権限がありません");
    
    await prisma.question.delete({ where: { id: id } });
    res.redirect("/");
  } catch (error) { next(error); }
});
module.exports = router;
