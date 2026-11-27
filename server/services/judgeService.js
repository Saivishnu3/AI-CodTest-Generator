
const JUDGE0_URL = process.env.JUDGE0_API_URL || "https://ce.judge0.com";

// Judge0 language IDs
const LANGUAGE_IDS = {
    javascript: 63,
    python: 71,
    java: 62,
    cpp: 54
};

export const executeCode = async (sourceCode, language, stdin = "") => {
    const languageId = LANGUAGE_IDS[language];

    if (!languageId) {
        throw new Error("Unsupported programming language.");
    }

    if (!sourceCode || !sourceCode.trim()) {
        throw new Error("Please provide code to execute.");
    }

    // Submit code to Judge0
    const submitResponse = await fetch(
        `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                source_code: sourceCode,
                language_id: languageId,
                stdin: stdin
            })
        }
    );

    if (!submitResponse.ok) {
        const errorText = await submitResponse.text();
        throw new Error(`Judge0 submission failed: ${errorText}`);
    }

    const submission = await submitResponse.json();

    if (!submission.token) {
        throw new Error("Judge0 did not return a submission token.");
    }

    // Check the execution result
    for (let attempt = 0; attempt < 30; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const resultResponse = await fetch(
            `${JUDGE0_URL}/submissions/${submission.token}?base64_encoded=false`,
            {
                method: "GET"
            }
        );

        if (!resultResponse.ok) {
            const errorText = await resultResponse.text();
            throw new Error(`Judge0 result failed: ${errorText}`);
        }

        const result = await resultResponse.json();

        // Status 1 = In Queue, 2 = Processing
        if (result.status?.id > 2) {
            return result;
        }
    }

    throw new Error("Code execution timed out. Please try again.");
};
