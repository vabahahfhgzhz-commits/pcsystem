import express from "express";
import bodyParser from "body-parser";
import fs from "fs";
import cors from "cors";
import multer from "multer";
import nodemailer from "nodemailer";
import { v4 as uuid } from "uuid";

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.static("public"));

const upload = multer({ dest: "public/slips/" });

function loadDB() {
  return JSON.parse(fs.readFileSync("./database.json"));
}

function saveDB(data) {
  fs.writeFileSync("./database.json", JSON.stringify(data, null, 2));
}

// ---------- Signup ----------
app.post("/signup", (req, res) => {
  const db = loadDB();
  const { email, password, name } = req.body;

  if (db.users.find((u) => u.email === email)) {
    return res.json({ ok: false, msg: "Email already used" });
  }

  db.users.push({
    id: uuid(),
    email,
    password,
    name
  });

  saveDB(db);
  res.json({ ok: true });
});

// ---------- Login ----------
app.post("/login", (req, res) => {
  const db = loadDB();
  const { email, password } = req.body;

  if (email === db.admin.username && password === db.admin.password) {
    return res.json({ ok: true, admin: true });
  }

  const user = db.users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) return res.json({ ok: false });

  res.json({ ok: true, admin: false, user });
});

// ---------- Get computers ----------
app.get("/computers", (req, res) => {
  const db = loadDB();
  res.json(db.computers);
});

// ---------- Book computer + upload slip ----------
app.post("/book", upload.single("slip"), async (req, res) => {
  const db = loadDB();
  const { userId, computerId, days } = req.body;

  const slip = req.file ? req.file.filename : null;

  const booking = {
    id: uuid(),
    userId,
    computerId,
    days,
    slip,
    time: new Date().toISOString(),
    status: "pending"
  };

  db.bookings.push(booking);
  saveDB(db);

  // ---- Send mail to admin ----
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "vabahahfhgzhz@gmail.com",
      pass: "kjnl uwwn gtmq sple" // App Password
    }
  });

  await transporter.sendMail({
    from: "vabahahfhgzhz@gmail.com",
    to: "Domelovefluk2544@gmail.com",
    subject: "มีการจองเครื่องใหม่",
    html: `
      <h2>รายการจองใหม่</h2>
      <p>คอมหมายเลข: ${computerId}</p>
      <p>จำนวนวัน: ${days}</p>
      <p>ผู้ใช้: ${userId}</p>
      <p>ดูสลิป: /slips/${slip}</p>
    `
  });

  res.json({ ok: true });
});

// ---------- Admin update expire ----------
app.post("/admin/update", (req, res) => {
  const db = loadDB();
  const { id, expire } = req.body;

  const pc = db.computers.find((c) => c.id == id);
  pc.expire = expire;

  saveDB(db);
  res.json({ ok: true });
});

// ---------- Start ----------
app.listen(10000, () => console.log("Server running..."));
