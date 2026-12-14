import express from "express";
const router = express.Router();
import bcrypt from "bcrypt";
import Admin_Profile from "../../Models/User_modle.js";


router.post('/api/admin/update_profile', async (req, res) => {
  try {
    const { name, email, phone, location } = req.body;

    const admin = await Admin_Profile.findOne({ email });

    if (!admin) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    await Admin_Profile.updateMany({ email }, { $set: { name, phone, location } })

    res.status(200).json({
      message: "User_Profile updated successfull",
    })

  } catch (error) {
    return res.status(500).json({ message: "update failed" })
  }

})


router.post('/api/admin/change_password', async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;

    const admin = await Admin_Profile.findOne({ email });

    if (!admin) {
      return res.status(401).json({ message: "Invalid emial or password!" });
    }

    const ismatch = await bcrypt.compare(currentPassword, admin.password)

    if (!ismatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await Admin_Profile.updateOne({ email }, { $set: { password: hashedPassword } })

    const checking = await bcrypt.compare(currentPassword, admin.password)

    res.status(200).json({
      message: "password changed",
    })

  } catch (error) {
    return res.status(500).json({ message: "update failed" })
  }

})

export default router;