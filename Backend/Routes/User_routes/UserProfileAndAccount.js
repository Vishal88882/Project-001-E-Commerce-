import express from "express";
const router = express.Router();
import bcrypt from "bcrypt";
import User_Profile from "../../Models/User_modle.js";

router.post('/api/change_password', async (req, res) => {
    try {
        const { email, currentPassword, newPassword } = req.body;

        const user = await User_Profile.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: "Invalid emial or password!" });
        }

        const ismatch = await bcrypt.compare(currentPassword, user.password)

        if (!ismatch) {
            return res.status(401).json({ message: "Invalid email or password" })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await User_Profile.updateOne({ email }, { $set: { password: hashedPassword } })

        const checking = await bcrypt.compare(currentPassword, user.password)

        if (!checking) (
            console.log("same hai")
        )
        res.status(200).json({
            message: "password changed",
        })

    } catch (error) {
        return res.status(500).json({ message: "update failed" })
    }

})

router.post('/api/update_profile', async (req, res) => {
    try {
        const { name, email, phone, location } = req.body;

        const user = await User_Profile.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: "Invalid user" });
        }

        await User_Profile.updateMany({ email }, { $set: { name, email, phone, location } })

        res.status(200).json({
            message: "User_Profile updated successfull",
        })

    } catch (error) {
        return res.status(500).json({ message: "update failed" })
    }

})


router.post('/api/delete_profile', async (req, res) => {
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