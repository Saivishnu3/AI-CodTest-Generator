
import mongoose from "mongoose";

const exampleSchema = new mongoose.Schema({
    input: {
        type: String,
        required: true
    },
    output: {
        type: String,
        required: true
    },
    explanation: {
        type: String,
        default: ""
    }
});

const testCaseSchema = new mongoose.Schema({
    input: {
        type: String,
        required: true
    },
    expectedOutput: {
        type: String,
        required: true
    },
    visibility: {
        type: String,
        enum: ["public", "hidden"],
        default: "public"
    },
    explanation: {
        type: String,
        default: ""
    }
});

const problemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    inputFormat: {
        type: String,
        required: true
    },
    outputFormat: {
        type: String,
        required: true
    },
    constraints: [{
        type: String
    }],
    examples: [exampleSchema],
    testCases: [testCaseSchema],
    originalQuestion: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

const Problem = mongoose.model("Problem", problemSchema);

export default Problem;
