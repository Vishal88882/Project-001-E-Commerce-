import express from "express";
const router = express.Router();
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";
import User_Profile from "../../Models/User_modle.js";

router.post('/signup', async (req, res) => {

  try {

    const { name, password, email, phone, location } = req.body;
    if (!name || !password || !email || !phone || !location) {
      return res.status(400).json({ success: false, message: "All signup fields are required" });
    }
    const existingUser = await User_Profile.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser_Profile = await User_Profile.create({
      name,
      password: hashedPassword,
      email: email.toLowerCase().trim(),
      phone,
      location
    });

    res.status(201).json({
      success: true,
      data: {
        name: newUser_Profile.name,
        email: newUser_Profile.email,
        phone: newUser_Profile.phone,
        location: newUser_Profile.location,
      },
    });


  }
  catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User_Profile.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const ismatch = await bcrypt.compare(password, user.password);
    if (!ismatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }
    const token = jwt.sign(
      { user: user._id, email: user.email, role: "user" }, // Data stored inside token (Use "admin" in Admin login)
      process.env.JWT_SECRET,         // Secret key from .env
      { expiresIn: "1d" }             // Expiration time
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { name: user.name, email: user.email, phone: user.phone, location: user.location }
    })
  } catch (error) {
    return res.status(500).json({ message: "login failed" })
  }

})

export default router;