import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    allocatedHours: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        enum: ["Assigned", "In Progress", "Completed"],
        default: "Assigned"
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const Task = mongoose.model("Task", taskSchema);

export default Task;