import mongoose from "mongoose";

let connectionPromise;

const connectDB = () => {
    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(process.env.MONGODB_URI)
            .catch((error) => {
                connectionPromise = undefined;
                throw error;
            });
    }

    return connectionPromise;
};

export default connectDB;
