import express from "express";
const router = express.Router();
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";
import User_Profile from "../../Models/User_modle.js";

router.post('/api/signup', async (req, res) => {

  try {

    const { name, password, email, phone, location } = req.body;

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser_Profile = await User_Profile.create({
      name,
      password: hashedPassword,
      email,
      phone,
      location
    });

    res.status(201).json({
      success: true,
      data: newUser_Profile,
      hashed_Password: hashedPassword
    })

  }
  catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
})

router.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User_Profile.findOne({ email });
    const ismatch = await bcrypt.compare(password, user.password)


    if (!user) {
      return res.status(401).json({ message: "Invalid emial or password!" });
    }
    if (!ismatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }
    const token = jwt.sign(
      { id: user.username, role: "user" }, // Data stored inside token (Use "admin" in Admin login)
      process.env.JWT_SECRET,         // Secret key from .env
      { expiresIn: "1d" }             // Expiration time
    );

    res.status(200).json({
      message: "loggin successfull",
      token,
      user: { id: user.username, name: user.name, email: user.email }
    })
  } catch (error) {
    return res.status(500).json({ message: "login failed" })
  }

})

export default router;