import express from 'express';
import corsMiddleware from "./MiddleWare/corsMiddleware.js";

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

app.use('/api/users', UserAuthentication)
app.use('/api/users', UserProfileAndAccount)

app.use('/api/admin', AdminAuthentication)
app.use('/api/admin', AdminProfileAndAccount)

// =================================================================Server checking routes=====================================================
app.get('/api/status', (req, res) => {
  res.json({ message: 'Server is running.', database: 'connected' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
