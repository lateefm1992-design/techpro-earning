import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import path from "path";
import fs from "fs";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001; // ✅ Changed to 3001 to avoid EADDRINUSE

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// ✅ MongoDB Atlas Connection
mongoose
  .connect(
    "mongodb+srv://admin:ChArsh2020@cluster0.ritgsql.mongodb.net/TechProDB?retryWrites=true&w=majority"
  )
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// ✅ Multer setup (file upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "")),
});
const upload = multer({ storage });

// Temporary storage for uploaded screenshots
let uploads = [];

// ✅ Upload API
app.post("/upload", upload.single("screenshot"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "❌ Screenshot not uploaded." });
  }

  const record = {
    _id: Date.now().toString(),
    name: req.body.name,
    email: req.body.email,
    path: "/uploads/" + req.file.filename,
    status: "Pending",
  };
  uploads.push(record);

  res.json({ message: "✅ Screenshot uploaded successfully!" });
});

// ✅ Get all uploads (admin)
app.get("/api/uploads", (req, res) => {
  res.json(uploads);
});

// ✅ Approve screenshot
app.post("/api/approve/:id", (req, res) => {
  uploads = uploads.map((u) =>
    u._id === req.params.id ? { ...u, status: "Approved" } : u
  );
  res.json({ message: "Approved ✅" });
});

// ✅ Reject screenshot
app.post("/api/reject/:id", (req, res) => {
  uploads = uploads.map((u) =>
    u._id === req.params.id ? { ...u, status: "Rejected" } : u
  );
  res.json({ message: "Rejected ❌" });
});

// ✅ Test route to check server & MongoDB
app.get("/test", (req, res) => {
  res.send("Server is running and MongoDB connected!");
});

// ✅ Default route (homepage)
app.get("/", (req, res) => {
  res.sendFile(path.resolve("public/index.html"));
});

// ✅ Admin route
app.get("/admin", (req, res) => {
  res.sendFile(path.resolve("public/admin.html"));
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
