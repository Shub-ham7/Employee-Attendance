const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Employee = require("./models/Employee");
const Attendance = require("./models/Attendance");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/employees", async (req, res) => {
  try {
    const { name, employeeId, email, department } = req.body;

    if (!name || !employeeId || !email || !department) {
      return res.status(400).json({ message: "All employee fields are required" });
    }

    const employee = await Employee.create({
      name: name.trim(),
      employeeId: employeeId.trim(),
      email: email.trim(),
      department: department.trim()
    });

    res.status(201).json(employee);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Employee ID or email already exists" });
    }
    res.status(500).json({ message: "Could not add employee" });
  }
});

// Get employees; optional search by employee ID
app.get("/api/employees", async (req, res) => {
  try {
    const search = req.query.search || "";
    const employees = await Employee.find({
      employeeId: { $regex: search, $options: "i" }
    }).sort({ name: 1 });

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch employees" });
  }
});

app.post("/api/attendance", async (req, res) => {
  try {
    const { employeeId, status } = req.body;

    if (!employeeId || !["Present", "Absent"].includes(status)) {
      return res.status(400).json({ message: "Valid employee ID and status are required" });
    }

    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const now = new Date();
    const date = now.toLocaleDateString("en-CA");
    const checkInTime = status === "Present"
      ? now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
      : null;

    const record = await Attendance.create({
      employeeId: employee.employeeId,
      employeeName: employee.name,
      date,
      status,
      checkInTime
    });

    res.status(201).json(record);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Attendance already marked for this employee today" });
    }
    res.status(500).json({ message: "Could not mark attendance" });
  }
});

app.get("/api/attendance", async (req, res) => {
  try {
    const { date, status, search } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { employeeId: { $regex: search, $options: "i" } },
        { employeeName: { $regex: search, $options: "i" } }
      ];
    }

    const records = await Attendance.find(filter).sort({ date: -1, employeeName: 1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch attendance" });
  }
});

app.get("/api/dashboard", async (req, res) => {
  try {
    const date = req.query.date || new Date().toLocaleDateString("en-CA");
    const totalEmployees = await Employee.countDocuments();
    const present = await Attendance.countDocuments({ date, status: "Present" });
    const absent = await Attendance.countDocuments({ date, status: "Absent" });

    res.json({ totalEmployees, present, absent, date });
  } catch (error) {
    res.status(500).json({ message: "Could not load dashboard" });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch(error => console.log("MongoDB connection error:", error.message));
