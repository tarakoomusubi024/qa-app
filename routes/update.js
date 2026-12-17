var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId, validText, categories, canEdit } = require("../lib/helpers");


router.get("/", requireLogin, async function(req, res, next) {

  const id = Number(req.query.id);
  try {
    if (!validId(id)) return res.status(400).send("IDが正しくありません");

    const question = await prisma.question.findUnique({ where: { id: id } });

    if (!question) return res.status(404).send("質問が見つかりません");
    if (!canEdit(question, req)) return res.status(403).send("編集権限がありません");
    res.render("update", { question: question });
  } catch (error) { next(error); }
});
router.post("/", requireLogin, async function(req, res, next) {
  
    const id = Number(req.body.id);
    const title = req.body.title;
    const content = req.body.content;
    const category = req.body.category;
  try {

    if (!validId(id) || !validText(title, 200) || !validText(content, 10000) || !categories.includes(category)) {
      return res.status(400).send("入力が正しくありません");

    }
    
    const question = await prisma.question.findUnique({ where: { id: id } });
    if (!question) return res.status(404).send("質問が見つかりません");
    if (!canEdit(question, req)) 
        return res.status(403).send("編集権限がありません");
    await prisma.question.update({
      where: { id: id }, data: { title: title, content: content, category: category }
    });
    res.redirect("/detail?id=" + id);
  } catch (error) { next(error); }
});
module.exports = router;
