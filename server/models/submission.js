
import mongoose from "mongoose";

const testResultSchema = new mongoose.Schema({
    testCase: {
        type: Number,
        required: true
    },
    visibility: {
        type: String,
        enum: ["public", "hidden"]
    },
    passed: {
        type: Boolean,
        required: true
    },
    actualOutput: {
        type: String,
        default: ""
    },
    expectedOutput: {
        type: String,
        default: ""
    },
    error: {
        type: String,
        default: ""
    },

    time: {
        type: Number,
        default: 0
    },

    memory: {
        type: Number,
        default: 0
    }
});

const submissionSchema = new mongoose.Schema({
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Problem"
    },
    language: {
        type: String,
        enum: ["javascript", "python", "java", "cpp"],
        required: true
    },
    code: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Accepted", "Partially Accepted", "Failed"],
        default: "Failed"
    },
    passed: {
        type: Number,
        default: 0
    },
    failed: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        default: 0
    },
    executionTime: {
        type: Number,
        default: 0
    },
    memoryUsage: {
        type: Number,
        default: 0
    },
    testResults: [testResultSchema]
}, {
    timestamps: true
});

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
