import mongoose from "mongoose";


// Schema for individual task entries inside a WorkBlog
const workBlogEntrySchema = new mongoose.Schema({

    task: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
        required: true
    },

    hoursWorked: {
        type: Number,
        required: true,
        min: 0.1
    },

    workDescription: {
        type: String,
        required: true,
        trim: true
    },

    progress: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    }

});


// Main WorkBlog Schema
const workBlogSchema = new mongoose.Schema({

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    workDate: {
        type: Date,
        required: true
    },

    entries: {
        type: [workBlogEntrySchema],
        required: true,
        validate: {
            validator: function (value) {
                return value.length > 0;
            },
            message: "A WorkBlog must contain at least one task entry"
        }
    },

    status: {
        type: String,
        enum: ["Submitted", "Approved", "Needs Correction"],
        default: "Submitted"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewComment: {
        type: String,
        trim: true,
        default: ""
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});



workBlogSchema.index(
    { employee: 1, project: 1, workDate: 1 },
    {
        unique: true,
        partialFilterExpression: { isActive: true }
    }
);


const WorkBlog = mongoose.model("WorkBlog", workBlogSchema);

export default WorkBlog;