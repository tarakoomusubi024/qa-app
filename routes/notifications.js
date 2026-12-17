var express = require("express");
var router = express.Router();
const prisma = require("../lib/db");
const { requireLogin, validId } = require("../lib/helpers");

router.get("/", requireLogin, async function(req, res, next) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.session.userId }, orderBy: { createdAt: "desc" }, include: { question: true }
    });
    res.render("notifications", { notifications: notifications });
  } catch (error) { next(error); }
});
router.post("/", requireLogin, async function(req, res, next) {
  const id = Number(req.body.id);
  try {
    if (!validId(id)) return res.status(400).send("IDが正しくありません");
    const notification = await prisma.notification.findFirst({ where: { id: id, userId: req.session.userId } });
    if (!notification) return res.status(404).send("通知が見つかりません");
    await prisma.notification.update({
      where: { id: id }, data: { read: req.body.read === "true" }
    });
    res.redirect("/notifications");
  } catch (error) { next(error); }
});
module.exports = router;
