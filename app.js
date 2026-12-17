require("dotenv").config();
var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");
const prisma = require("./lib/db");

var app = express();
const production = process.env.NODE_ENV === "production";
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error("SESSION_SECRET を .env に設定してください");
}
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(logger("dev"));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(session({
  store: new PgSession({ conString: process.env.DATABASE_URL }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: production, maxAge: 1000 * 60 * 60 * 24 }
}));

// ログイン情報と、フォーム送信を検証するトークンを各画面に渡す
app.use(async function (req, res, next) {
  try {
    if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString("hex");
    if (req.method === "POST" && (!req.body || req.body._csrf !== req.session.csrf)) {
      return res.status(403).send("無効なフォームです。ページを再読み込みしてください。");
    }
    res.locals.csrf = req.session.csrf;
    res.locals.viewer = null;
    res.locals.unread = 0;
    if (req.session.userId) {
      const user = await prisma.user.findUnique({
        where: { id: req.session.userId }, select: { id: true, username: true }
      });
      if (user) {
        res.locals.viewer = user;
        res.locals.unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
      } else {
        delete req.session.userId;
      }
    }
    next();
  } catch (error) { next(error); }
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, skip: function(req) { return req.method !== "POST"; } });
app.use("/", require("./routes/index"));
app.use("/search", require("./routes/search"));
app.use("/register", authLimiter, require("./routes/register"));
app.use("/login", authLimiter, require("./routes/login"));
app.use("/logout", require("./routes/logout"));
app.use("/create", require("./routes/create"));
app.use("/detail", require("./routes/detail"));
app.use("/update", require("./routes/update"));
app.use("/delete", require("./routes/delete"));
app.use("/answer", require("./routes/answer"));
app.use("/deleteAnswer", require("./routes/deleteAnswer"));
app.use("/resolve", require("./routes/resolve"));
app.use("/best", require("./routes/best"));
app.use("/like", require("./routes/like"));
app.use("/notifications", require("./routes/notifications"));

app.use(function (req, res, next) { next(createError(404)); });
app.use(function (err, req, res, next) {
  console.error(err);
  res.status(err.status || 500).send(err.status === 404 ? "ページが見つかりません" : "サーバーエラー");
});
module.exports = app;
