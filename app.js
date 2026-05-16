const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");
const Patient = require("./models/Patient");
const { customAlphabet } = require("nanoid");
const session = require("express-session");

const MONGO_URL = "mongodb://localhost:27017/healthconnect";

main()
  .then(() => console.log("✅ Connected to DB"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

const nanoid = customAlphabet("0123456789", 12);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(
  session({
    secret: "yourSecretKey",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(express.static(path.join(__dirname, "public")));

// ------------------ HOMEPAGE ------------------
app.get("/", (req, res) => {
  res.render("homepage.ejs", {
    title: "Digital Health Record System - Kerala",
    appName: "HealthConnect Kerala",
    heroTitle: "Your Health, One Scan Away",
    heroDesc:
      "Each patient receives a unique digital Health ID card with a QR code...",
    heroImage: "/Gemini_Generated_Image.png",
    footerNote: "A project for public health and sustainable development.",
    features: [
      {
        title: "Unified Health Records",
        desc: "A single, secure platform...",
        icon: "<svg>...</svg>",
      },
      {
        title: "Disease Prevention",
        desc: "Empower public health surveillance...",
        icon: "<svg>...</svg>",
      },
      {
        title: "Supporting SDG Goals",
        desc: "Contribute to UN's SDG Goal 3...",
        icon: "<svg>...</svg>",
      },
    ],
  });
});

// ------------------ SIGNIN ------------------
app.get("/signin", (req, res) => {
  res.render("signin", { appName: "HealthConnect Kerala" });
});

app.post("/signin", async (req, res) => {
  const { healthId, password } = req.body;
  const roleQuery = req.query.role; // 'facility' for doctor, undefined for patient

  try {
    if (roleQuery === "facility") {
      // Doctor login
      const doctor = await Doctor.findOne({ licenseNumber: healthId, password });
      if (!doctor)
        return res.json({ success: false, message: "Invalid credentials" });
      if (!doctor.approved)
        return res.json({
          success: false,
          message: "Account not approved yet",
        });

      req.session.user = doctor;
      req.session.role = "doctor";
      return res.redirect("/doctor/dashboard");
    } else {
      // Patient login
      const patient = await Patient.findOne({ healthId, password });
      if (!patient)
        return res.json({ success: false, message: "Invalid credentials" });

      req.session.user = patient;
      req.session.role = "patient";
      return res.redirect("/patient/dashboard");
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ------------------ REGISTER ------------------
app.get("/register/patient", (req, res) => {
  res.render("registerPatient", { appName: "HealthConnect Kerala" });
});

app.post("/register/patient", async (req, res) => {
  const { firstName, lastName, email, password, aadhaar, phone, dob, gender } =
    req.body;

  const healthId = nanoid();

  try {
    const patient = new Patient({
      firstName,
      lastName,
      email,
      password, // ⚠️ hash in prod
      healthId,
      aadhaar,
      phone,
      dob,
      gender,
    });

    await patient.save();

    // Auto login patient after registration
    req.session.user = patient;
    req.session.role = "patient";

    res.redirect("/patient/dashboard");
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

app.get("/register/doctor", (req, res) => {
  res.render("registerDoctor", { appName: "HealthConnect Kerala" });
});

app.post("/register/doctor", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      licenseNumber,
      specialization,
      hospital,
      phone,
    } = req.body;

    const newDoctor = new Doctor({
      firstName,
      lastName,
      email,
      password, // ⚠️ hash in prod
      licenseNumber,
      specialization,
      hospital,
      phone,
      approved: false, // default not approved
    });

    await newDoctor.save();

    res.send("Doctor account created! Waiting for admin approval.");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error registering doctor");
  }
});

// ------------------ DASHBOARDS ------------------
app.get("/patient/dashboard", (req, res) => {
  if (!req.session.user || req.session.role !== "patient") {
    return res.redirect("/signin");
  }
  res.render("dashboardPatient", { user: req.session.user });
});

app.get("/doctor/dashboard", (req, res) => {
  if (!req.session.user || req.session.role !== "doctor") {
    return res.redirect("/signin?role=facility");
  }
  res.render("dashboardDoctor", { user: req.session.user });
});

// ------------------ LOGOUT ------------------
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// ------------------ START SERVER ------------------
app.listen(3000, () => {
  console.log("🚀 Server is running on http://localhost:3000");
});
