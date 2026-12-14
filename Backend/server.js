import express from 'express';
import corsMiddleware from "./Middleware/corsMiddleware.js";

import dotenv from 'dotenv';
import connectDB from './Config/db.js';

import AdminProfileAndAccount from "./Routes/Admin_routes/AdminProfileAndAccount.js"
import AdminAuthentication from "./Routes/Admin_routes/AdminAuthentication.js"

import UserAuthentication from "./Routes/User_routes/UserAuthentication.js"
import UserProfileAndAccount from "./Routes/User_routes/UserProfileAndAccount.js"


dotenv.config();
const PORT = process.env.PORT || 5000;

const app = express();
app.use(express.json(), corsMiddleware);


connectDB();

app.use('/users', UserAuthentication)
app.use('/users', UserProfileAndAccount)

app.use('/admin', AdminAuthentication)
app.use('/admin', AdminProfileAndAccount)

// =================================================================Server checking routes=====================================================
app.get('/api/status', (req, res) => {
  res.json({ message: 'Server is running and connected to DB!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
