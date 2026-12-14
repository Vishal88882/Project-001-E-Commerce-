import express from "express";
const router = express.Router();
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";

import Admin_Profile from "../../Models/Admin_modle.js";

router.post('/api/admin/signup', async (req, res) => {
  try {

    const { name, password, email, phone, location, admin_code } = req.body;

    if (admin_code != "alphanumeric123") {
      return res.status(401).json({ message: "Access Denied" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const hashedadmin_code = await bcrypt.hash(admin_code, 12);

    const newAdmin_Profile = await Admin_Profile.create({
      name,
      password: hashedPassword,
      email,
      phone,
      location,
      admin_code: hashedadmin_code,
    });

    res.status(201).json({
      success: true,
      data: newAdmin_Profile,
      hashed_Password: hashedPassword,
      hashed_admin_code: hashedadmin_code
    })

  }
  catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    })
  }
})


router.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin_Profile.findOne({ email });
    const ismatch = await bcrypt.compare(password, admin.password)


    if (!admin) {
      return res.status(401).json({ message: "Invalid emial or password!" });
    }
    if (!ismatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }
    const token = jwt.sign(
      { id: user.username, role: "admin" }, 
      process.env.JWT_SECRET,         
      { expiresIn: "1d" }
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