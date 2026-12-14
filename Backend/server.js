import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(
  cors({
    origin: 'http://localhost:5173', // apne frontend ka URL daalein (jaise 5173 ya 3000)
    credentials: true,
  })
)

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected '))
  .catch((err) => console.error('Connection error:', err));


const User_ProfileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  }
});

const Admin_ProfileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  admin_code:{
    type:String,
    required:true
  },
  location: {
    type: String,
    required: true
  },
  role: {
    type: String,
    default: 'admin'
  }
});

const User_Profile = mongoose.model("User_Profile", User_ProfileSchema);
const Admin_Profile = mongoose.model("Admin_Profile", Admin_ProfileSchema);

// ================================================================User's Routes============================================================
app.post('/api/signup', async (req, res) => {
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

app.post('/api/login', async (req, res) => {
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

    res.status(200).json({
      message: "loggin successfull",
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: "login failed" })
  }

})

app.post('/api/change_password', async (req, res) => {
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



app.post('/api/update_profile', async (req, res) => {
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


app.post('/api/delete_profile', async (req, res) => {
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

// =====================================================Admin Routes===================================================================


app.post('/api/admin/signup', async (req, res) => {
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
      admin_code:hashedadmin_code,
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


app.post('/api/admin/login', async (req, res) => {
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

    res.status(200).json({
      message: "loggin successfull",
      user: {
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        location: admin.location,
      },
    })
  } catch (error) {
    return res.status(500).json({ message: "login failed" })
  }

})



// MCV structure
app.post('/api/admin/update_profile', async (req, res) => {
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


app.post('/api/admin/change_password', async (req, res) => {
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

// =================================================================Server checking routes=====================================================
app.get('/api/status', (req, res) => {
  res.json({ message: 'Server is running and connected to DB!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
