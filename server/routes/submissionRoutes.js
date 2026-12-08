
import express from "express";
import mongoose from "mongoose";
import { executeCode } from "../services/judgeService.js";
import Problem from "../models/problem.js";
import Submission from "../models/submission.js";

const router = express.Router();

// Execute submitted code with custom input
router.post("/run", async (req, res) => {
    try {
        const { code, language, stdin = "" } = req.body || {};

        if (!code || typeof code !== "string" || !code.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide source code."
            });
        }

        if (!language) {
            return res.status(400).json({
                success: false,
                message: "Please select a programming language."
            });
        }

        const result = await executeCode(code, language, stdin);

        return res.status(200).json({
            success: true,
            message: "Code executed successfully.",
            data: {
                stdout: result.stdout,
                stderr: result.stderr,
                compile_output: result.compile_output,
                status: result.status,
                time: result.time,
                memory: result.memory
            }
        });

    } catch (error) {
        console.error("Code Execution Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to execute code."
        });
    }
});


// Execute code against all test cases stored in MongoDB
router.post("/run-all", async (req, res) => {
    try {
        const { problemId, code, language } = req.body || {};

        // Validate input
        if (!problemId || !mongoose.Types.ObjectId.isValid(problemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid problem ID."
            });
        }

        if (!code || typeof code !== "string" || !code.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide source code."
            });
        }

        if (!["javascript", "python", "java", "cpp"].includes(language)) {
            return res.status(400).json({
                success: false,
                message: "Please select a supported programming language."
            });
        }

        // Find problem in MongoDB
        const foundProblem = await Problem.findById(problemId);

        if (!foundProblem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found."
            });
        }

        const testCases = foundProblem.testCases || [];

        if (testCases.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No test cases found for this problem."
            });
        }

        let passed = 0;
        let failed = 0;
        const testResults = [];

        let executionTime = 0;
        let memoryUsage = 0;

        // Execute code against each test case
        for (let i = 0; i < testCases.length; i++) {
            const test = testCases[i];

            try {
                const result = await executeCode(
                    code,
                    language,
                    test.input
                );
                //Capture Judge0 execution metrics
                const testTime = Number(result.time) || 0;
                const testMemory = Number(result.memory) || 0;

                //Track Maximum execution time and memory across test cases

                executionTime = Math.max(executionTime, testTime);
                memoryUsage = Math.max(memoryUsage, testMemory);


                const actualOutput = (result.stdout || "")
                    .replace(/\r\n/g, "\n")
                    .trim();

                const expectedOutput = (test.expectedOutput || "")
                    .replace(/\r\n/g, "\n")
                    .trim();

                const isAccepted =
                    result.status?.description === "Accepted";

                const isPassed =
                    isAccepted && actualOutput === expectedOutput;

                if (isPassed) {
                    passed++;
                } else {
                    failed++;
                }

                testResults.push({
                    testCase: i + 1,
                    visibility: test.visibility,
                    passed: isPassed,
                    actualOutput: result.stdout || "",
                    expectedOutput: test.expectedOutput || "",
                    error: isAccepted
                        ? ""
                        : result.compile_output ||
                          result.stderr ||
                          result.status?.description ||
                          "Execution failed.",

                    time: testTime,
                    memory: testMemory
                });

            } catch (error) {
                failed++;

                testResults.push({
                    testCase: i + 1,
                    visibility: test.visibility,
                    passed: false,
                    actualOutput: "",
                    expectedOutput: test.expectedOutput || "",
                    error: error.message,
                    time: 0,
                    memory: 0
                });
            }
        }

        // Determine overall submission status
        let submissionStatus = "Failed";

        if (passed === testCases.length) {
            submissionStatus = "Accepted";
        } else if (passed > 0) {
            submissionStatus = "Partially Accepted";
        }

        // Save submission in MongoDB
        const savedSubmission = await Submission.create({
            problemId: foundProblem._id,
            language,
            code,
            status: submissionStatus,
            passed,
            failed,
            total: testCases.length,
            executionTime,
            memoryUsage,
            testResults
        });

        console.log("Submission saved successfully in MongoDB!");
        console.log("Submission ID:", savedSubmission._id);
        console.log("Status:", submissionStatus);

        // Hide actual and expected outputs for hidden test cases
        const safeTestResults = testResults.map(test => {
            if (test.visibility === "hidden") {
                return {
                    testCase: test.testCase,
                    visibility: "hidden",
                    passed: test.passed
                };
            }

            return {
                testCase: test.testCase,
                visibility: "public",
                passed: test.passed,
                actualOutput: test.actualOutput,
                expectedOutput: test.expectedOutput,
                error: test.error
            };
        });

        return res.status(200).json({
            success: true,
            message: "All test cases executed successfully.",
            data: {
                submissionId: savedSubmission._id,
                status: submissionStatus,
                passed,
                failed,
                total: testCases.length,
                executionTime,
                memoryUsage,
                testResults: safeTestResults
            }
        });

    } catch (error) {
        console.error("Test Case Execution Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to execute test cases."
        });
    }
});


// Get submission history of Dashboard

router.get("/history", async (req, res) => {
    try {
        const submissions = await Submission.find()
        .populate("problemId", "title")
        .sort({ createdAt: -1})
        .select("problemId language status passed failed total executionTime memoryUsage createdAt testResults");

    // Protect hidden test-case details
    const formattedSubmissions = submissions.map((submission) => {
        const submissionData = submission.toObject();

        submissionData.testResults = submissionData.testResults.map((test) => {
            if(test.visibility === "hidden"){
                return {
                    testCase: test.testCase,
                    visibility: test.visibility,
                    passed: test.passed
                };
            }
            return test;
        });
        return submissionData;
    });
        return res.status(200).json({
            success: true,
            message:"Submission history fetched successfully.",
            data: formattedSubmissions
        });
    } catch(error) {
        console.error("History Fetch Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch submission history."
        });
    }
});

export default router;
