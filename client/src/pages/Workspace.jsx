import { runAllTestCases } from "../services/api";
import { useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { generateProblem } from "../services/api";

import CodeEditor from "../components/CodeEditor";
import TestCases from "../components/TestCases";
import Results from "../components/Results";

function Workspace() {
    const location = useLocation();

    const question = (location.state?.problem ?? "").trim();
    console.log("Workspace question:", question);

    const [problemData, setProblemData] = useState(null);
    const [loading, setLoading] = useState(Boolean(question));
    const [error, setError] = useState("");

    const [results, setResults] = useState(null);
    const [running, setRunning] = useState(false);
    const [runError, setRunError] = useState("");

    const [language, setLanguage] = useState("java");

    const starterCodes = {
        javascript: `function solution(input) {
    // Write your JavaScript solution here
    return input;
}`,
        python: `def solution(input):
    # Write your Python solution here
    return input`,


        java: `import java.util.*;
        public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Write your Java solution here

        sc.close();
    }
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your C++ solution here
    return 0;
}`
    };

    const [code, setCode] = useState(starterCodes.java);

    // Generate the problem using AI
    useEffect(() => {
        if (!question) {
            setLoading(false);
            setError("No coding problem selected. Please return to Home and enter a question.");
            return;
        }

        let cancelled = false;

        const fetchProblem = async () => {
            try {
                setLoading(true);
                setError("");
                setProblemData(null);

                console.log("Calling generateProblem API...");

const result = await generateProblem(question);

console.log("generateProblem API response:", result);
console.log("Generated problem data:", result.data);
console.log("Problem title:", result.data?.title);

                if (!result.success) {
                    throw new Error(result.message || "Problem generation failed.");
                }

                if (!cancelled) {
                    setProblemData(result.data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Failed to generate problem. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchProblem();

        return () => {
            cancelled = true;
        };
    }, [question]);

    const handleLanguageChange = (e) => {
        const selectedLanguage = e.target.value;
        setLanguage(selectedLanguage);
        setCode(starterCodes[selectedLanguage]);
    };

    
const handleRunCode = async () => {
    try {
        setRunning(true);
        setResults(null);
        setRunError("");

        if (!problemData?._id) {
            throw new Error("Problem ID is missing. Please generate the problem again.");
        }

        const response = await runAllTestCases(
            problemData._id,
            code,
            language
        );

        if (!response.success) {
            throw new Error(response.message || "Code execution failed.");
        }

        setResults(response.data);

    } catch (error) {
        setRunError(
            error.response?.data?.message ||
            error.message ||
            "Unable to execute code."
        );
    } finally {
        setRunning(false);
    }
};


    return (
        <main className="workspace-page">

            <div className="workspace-heading">
                <div>
                    <span className="section-label">CODING WORKSPACE</span>
                    <h1>Problem Workspace</h1>
                </div>
            </div>

            <div className="workspace-grid">

                <section className="problem-panel">
                    <h2>Problem Description</h2>

                    {loading && (
                        <div className="loading-message">
                            <h3>Generating Coding Problem...</h3>
                            <p>AI is preparing your problem. Please wait.</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            <h3>Unable to Load Problem</h3>
                            <p>{error}</p>
                        </div>
                    )}

                    {problemData && (
                        <>
                            <h3>{problemData.title}</h3>

                            <p>{problemData.description}</p>

                            <div className="info-card">
                                <strong>Input Format</strong>
                                <p>{problemData.inputFormat}</p>
                            </div>

                            <div className="info-card">
                                <strong>Output Format</strong>
                                <p>{problemData.outputFormat}</p>
                            </div>

                            <div className="info-card">
                                <strong>Constraints</strong>
                                {Array.isArray(problemData.constraints) ? (
                                    <ul>
                                        {problemData.constraints.map((constraint, index) => (
                                            <li key={index}>{constraint}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>{problemData.constraints}</p>
                                )}
                            </div>

                            <div className="info-card">
                                <strong>Examples</strong>

                                {problemData.examples?.map((example, index) => (
                                    <div key={index} className="example-card">
                                        <h4>Example {index + 1}</h4>

                                        <strong>Input:</strong>
                                        <pre>{example.input}</pre>

                                        <strong>Output:</strong>
                                        <pre>{example.output}</pre>

                                        {example.explanation && (
                                            <>
                                                <strong>Explanation:</strong>
                                                <p>{example.explanation}</p>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="info-card">
                                <strong>Instructions</strong>
                                <p>
                                    Read the problem carefully and implement
                                    your solution in the code editor.
                                </p>
                            </div>
                        </>
                    )}

                    <TestCases testCases={problemData?.testCases || []} />
                </section>

                <section className="coding-panel">

                    <div className="language-select">
                        <label htmlFor="language">Select Programming Language</label>

                        <select
                            id="language"
                            value={language}
                            onChange={handleLanguageChange}
                        >
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                        </select>
                    </div>

                    <button 
                    className="primary-btn"
                    onClick={handleRunCode}
                    disabled={running || loading || !problemData}
                    >
                        {running ? "Running..." : "Run Code"}
                    </button>

                    {runError && (
                        <p className="error-message">{runError}</p>
                    )}

                    <CodeEditor
                        key={language}
                        code={code}
                        setCode={setCode}
                        language={language}
                    />

                    <Results results={results} />
                    </section>
            </div>

            <div style={{ marginTop: "25px" }}>
                <Link to="/" className="secondary-btn">
                    Back to Home
                </Link>
            </div>
        </main>
    );
}

export default Workspace;
