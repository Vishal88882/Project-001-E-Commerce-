import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const connectDB = async () => {
    try {
        mongoose.connect(process.env.MONGO_URI)
            .then(() => console.log('Successfully connected '))
    } catch (error) {
        console.error('Connection error:', error);
    }
}

export default connectDB;