
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

const gemini = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    })
    : null;

const groq = process.env.GROQ_API_KEY
    ? new Groq({
        apiKey: process.env.GROQ_API_KEY
    })
    : null;

// Common prompt for both AI providers
const createPrompt = (userQuestion) => `
You are an expert programming problem setter.

Create a complete coding challenge based on this request:

${userQuestion}

Return valid JSON only. Do not include Markdown.

Use this exact structure:

{
  "title": "Problem title",
  "description": "Detailed problem description",
  "inputFormat": "Input format",
  "outputFormat": "Output format",
  "constraints": ["constraint 1", "constraint 2"],
  "examples": [
    {
      "input": "sample input",
      "output": "sample output",
      "explanation": "Explanation"
    }
  ],
  "testCases": [
    {
      "input": "test input",
      "expectedOutput": "correct output",
      "visibility": "public",
      "explanation": "Explanation"
    }
  ]
}

Requirements:
1. Generate at least two examples.
2. Generate at least five test cases.
3. Include normal, edge and boundary cases.
4. Include public and hidden test cases.
5. Ensure expected outputs are correct.
6. Do not generate solution code.
7. Keep input and output formats consistent.
`;

// Validate generated problem
const validateProblem = (data) => {
    if (
        !data.title ||
        !data.description ||
        !data.inputFormat ||
        !data.outputFormat ||
        !Array.isArray(data.constraints) ||
        !Array.isArray(data.examples) ||
        data.examples.length < 2 ||
        !Array.isArray(data.testCases) ||
        data.testCases.length < 5
    ) {
        throw new Error("Invalid AI-generated problem structure");
    }

    return data;
};

// Gemini provider
const generateWithGemini = async (prompt) => {
    const response = await gemini.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json"
        }
    });

    if (!response.text) {
        throw new Error("Gemini returned an empty response");
    }

    return JSON.parse(response.text);
};

// Groq provider

const generateWithGroq = async (prompt) => {
    const response = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
            {
                role: "system",
                content: "You generate accurate coding assessment problems. Ensure test case expected outputs are correct."
            },
            {
                role: "user",
                content: prompt
            }
        ],
        response_format: {
            type: "json_schema",
            json_schema: {
                name: "coding_problem",
                strict: true,
                schema: {
                    type: "object",
                    properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                        inputFormat: { type: "string" },
                        outputFormat: { type: "string" },
                        constraints: {
                            type: "array",
                            items: { type: "string" }
                        },
                        examples: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    input: { type: "string" },
                                    output: { type: "string" },
                                    explanation: { type: "string" }
                                },
                                required: ["input", "output", "explanation"],
                                additionalProperties: false
                            }
                        },
                        testCases: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    input: { type: "string" },
                                    expectedOutput: { type: "string" },
                                    visibility: {
                                        type: "string",
                                        enum: ["public", "hidden"]
                                    },
                                    explanation: { type: "string" }
                                },
                                required: ["input", "expectedOutput", "visibility", "explanation"],
                                additionalProperties: false
                            }
                        }
                    },
                    required: [
                        "title",
                        "description",
                        "inputFormat",
                        "outputFormat",
                        "constraints",
                        "examples",
                        "testCases"
                    ],
                    additionalProperties: false
                }
            }
        },
        max_completion_tokens: 6000
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
        throw new Error("Groq returned an empty response");
    }

    return JSON.parse(content);
};

// Main function
export const generateProblem = async (userQuestion) => {
    const prompt = createPrompt(userQuestion);

    // Try Gemini first
    if (gemini) {
        try {
            console.log("Trying Gemini...");

            const result = await generateWithGemini(prompt);

            console.log("Problem generated successfully using Gemini");

            return validateProblem(result);

        } catch (error) {
            console.error("Gemini failed:", error.message);
            console.log("Switching to Groq...");
        }
    }

    // Use Groq as fallback
    if (groq) {
        try {
            console.log("Trying Groq...");

            const result = await generateWithGroq(prompt);

            console.log("Problem generated successfully using Groq");

            return validateProblem(result);

        } catch (error) {
            console.error("Groq failed:", error.message);
            throw new Error("Both AI providers failed to generate the problem.");
        }
    }

    throw new Error("No AI provider is configured. Check your API keys.");
};
