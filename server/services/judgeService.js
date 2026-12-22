
const PISTON_URL = process.env.PISTON_API_URL || "http://localhost:2000";

const LANGUAGE_CONFIG = {
    javascript: {
        language: "javascript",
        version: "20.11.1",
        filename: "main.js"
    },
    python: {
        language: "python",
        version: "3.11.0",
        filename: "main.py"
    },
    java: {
        language: "java",
        version: "15.0.2",
        filename: "Main.java"
    },
    cpp: {
        language: "c++",
        version: "10.2.0",
        filename: "main.cpp"
    }
};

export const executeCode = async (sourceCode, language, stdin = "") => {
    const config = LANGUAGE_CONFIG[language];

    if (!config) {
        throw new Error("Unsupported programming language.");
    }

    if (!sourceCode || !sourceCode.trim()) {
        throw new Error("Please provide code to execute.");
    }

    const response = await fetch(`${PISTON_URL}/api/v2/execute`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            language: config.language,
            version: config.version,
            files: [
                {
                    name: config.filename,
                    content: sourceCode
                }
            ],
            stdin: stdin || ""
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Piston execution failed: ${errorText}`);
    }

    const result = await response.json();

    if (!result.run) {
        throw new Error("Piston did not return an execution result.");
    }

    const run = result.run;

    const compileOutput = result.compile?.output || "";
    const stderr = run.stderr || "";
    const stdout = run.stdout || "";

    let statusDescription = "Accepted";

    if (result.compile && result.compile.code !== 0) {
        statusDescription = "Compilation Error";
    } else if (run.signal) {
        statusDescription = "Runtime Error";
    } else if (run.code !== 0) {
        statusDescription = "Runtime Error";
    }

    return {
        stdout,
        stderr,
        compile_output: compileOutput,
        status: {
            description: statusDescription
        },
        time: Number(run.cpu_time) / 1000 || 0,
        memory: null,
        exitCode: run.code,
        signal: run.signal
    };
};
