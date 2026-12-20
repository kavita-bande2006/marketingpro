// MarketingPro backend: serves the website and stores enquiries
//import express from {express};
require("dotenv").config();
const express = require("express");
const path = require("path");


require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
const PORT = process.env.PORT || 3000;
const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err.message));

const Enquiry = mongoose.model(
  "Enquiry",
  new mongoose.Schema({
    name: String,
    phone: String,
    email: String,
    salary: Number,
    company: String,
     dob: {
        type: Date,
        required: true
    },
    status: { type: String, default: "New" },
    createdAt: { type: Date, default: Date.now },
  })
);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "10kb" }));
// ---------- Public: submit an enquiry ----------

app.post("/api/enquiries", async (req, res) => {
  const { name, phone, email, salary, company, dob } = req.body || {};

  // server-side validation
  if (!name || String(name).trim().length < 2) return res.status(400).json({ error: "Invalid name" });
  if (!/^[6-9]\d{9}$/.test(String(phone || ""))) return res.status(400).json({ error: "Invalid phone number" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""))) return res.status(400).json({ error: "Invalid email" });
  if (!(Number(salary) > 0)) return res.status(400).json({ error: "Invalid salary" });
  if (!company || String(company).trim().length < 2) return res.status(400).json({ error: "Invalid company" });

  try {
    const saved = await Enquiry.create({
      name: String(name).trim().slice(0, 100),
      phone: String(phone),
      email: String(email).trim().slice(0, 120),
      salary: Number(salary),
      company: String(company).trim().slice(0, 120),
      dob: new Date(dob),
    });
    res.status(201).json({ message: "Enquiry saved", id: saved._id });
  } catch (err) {
    console.error("Save error:", err.message);
    res.status(500).json({ error: "Could not save enquiry" });
  }
});


app.listen(PORT, () => {
  console.log(`MarketingPro running at http://localhost:${PORT}`);
});

