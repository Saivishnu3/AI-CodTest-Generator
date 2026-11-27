
import express from "express";
import { generateProblem } from "../services/aiService.js";
import Problem from "../models/problem.js";

const router = express.Router();

router.post("/generate", async (req, res) => {
    try {
        const { question } = req.body || {};

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a coding question."
            });
        }

        if (question.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Question must be under 2000 characters."
            });
        }

        // Generate the coding problem using AI
        const generatedProblem = await generateProblem(question.trim());

        //Normalize AI-generated test cases
        generatedProblem.testCases = generatedProblem.testCases.map(test => ({
            input: test.input ?? "",
            expectedOutput: test.expectedOutput ?? test.output ?? "",
            visibility: (test.visibility || "public").toLowerCase(),
            explanation: test.explanation || ""
        }));

        // Save the generated problem in MongoDB
        const savedProblem = await Problem.create({
            ...generatedProblem,
            originalQuestion: question.trim()
        });

        //Add logs here, after the clsoing braces
        console.log("Problem saved successfully in MongoDB!");
        console.log("Problem ID:", savedProblem._id);
        console.log("Problem Title:", savedProblem.title);

        // Convert saved document into a normal JavaScript object
        const problemData = savedProblem.toObject();

        // Send only public test cases to the frontend
        problemData.testCases = problemData.testCases.filter(
            test => test.visibility === "public"
        );

        res.status(200).json({
            success: true,
            message: "Problem generated and saved successfully.",
            data: problemData
        });

    } catch (error) {
        console.error("AI Generation Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to generate and save the coding problem. Please try again."
        });
    }
});

export default router;
