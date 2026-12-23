import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        trim: true
    },

    estimatedHours: {
        type: Number,
        required: true,
        min: 1
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true,

        validate: {
            validator: function (value) {
                return value >= this.startDate;
            },
            message: "End date must be after or equal to start date"
        }
    },

    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    teamLead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    status: {
        type: String,
        enum: ["Pending", "Accepted", "Active", "Completed", "On Hold"],
        default: "Pending"
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const Project = mongoose.model("Project", projectSchema);
export default Project;