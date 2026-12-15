import express from "express";
const router = express.Router();
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";

import Admin_Profile from "../../Models/Admin_modle.js";

router.post('/signup', async (req, res) => {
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
      data: {
        name: newAdmin_Profile.name,
        email: newAdmin_Profile.email,
        phone: newAdmin_Profile.phone,
        location: newAdmin_Profile.location
      }
    })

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

    const admin = await Admin_Profile.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const ismatch = await bcrypt.compare(password, admin.password)
    if (!ismatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }
    const token = jwt.sign(
      { user: admin._id, email: admin.email, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, phone: admin.phone, location: admin.location }
    })
  } catch (error) {
    return res.status(500).json({ message: "login failed" })
  }

})

router.delete('/delete_profile', async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await User_Profile.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: "User didn't found" });
        }

        await User_Profile.deleteOne({ email })
        res.status(200).json({
            message: "User deleted successfully",
        })

    } catch (error) {
        return res.status(500).json({ message: "logout failed" })
    }

})
export default router;