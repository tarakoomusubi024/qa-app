var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, canEdit } = require("../lib/helpers");

router.post("/", requireLogin, async function(req, res, next) {
  const id = Number(req.body.id);
  try {
    
    if (!validId(id)) return res.status(400).send("IDが正しくありません");
    
    const answer = await prisma.answer.findUnique({ where: { id: id } });
    
    if (!answer) return res.status(404).send("回答が見つかりません");
    
    if (!canEdit(answer, req)) return res.status(403).send("削除権限がありません");
    
    await prisma.answer.delete({ where: { id: id } });
    res.redirect("/detail?id=" + answer.questionId);
  } catch (error) { next(error); }
});
module.exports = router;
