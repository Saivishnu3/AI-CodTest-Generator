
import {
    CheckCircle2,
    XCircle,
    Activity
} from "lucide-react";

function Results({ results }) {
    return (
        <div className="results-container">
            <h3>
                <Activity size={18} />
                Execution Results
            </h3>

            {!results ? (
                <p className="empty-message">
                    Run your code to see execution results.
                </p>
            ) : (
                <>
                    <div className="result-summary">
                        <div>
                            <CheckCircle2 color="#22c55e" />
                            <span>Passed: {results.passed}</span>
                        </div>

                        <div>
                            <XCircle color="#ef4444" />
                            <span>Failed: {results.failed}</span>
                        </div>

                        <p>
                            Total Test Cases: {results.total}
                        </p>
                    </div>

                    <div className="test-results-list">
                        {results.testResults.map((test, index) => (
                            <div className="testcase-card" key={index}>
                                <strong>
                                    Test Case {test.testCase}
                                </strong>

                                {test.passed ? (
                                    <p style={{ color: "#22c55e" }}>
                                        <CheckCircle2 size={16} />
                                        {" "}Passed
                                    </p>
                                ) : (
                                    <p style={{ color: "#ef4444" }}>
                                        <XCircle size={16} />
                                        {" "}Failed
                                    </p>
                                )}

                                {test.visibility === "hidden" ? (
                                    <p>Hidden test case</p>
                                ) : (
                                    <>
                                        <p>
                                            <strong>Expected:</strong>
                                        </p>
                                        <pre>{test.expectedOutput}</pre>

                                        <p>
                                            <strong>Actual:</strong>
                                        </p>
                                        <pre>{test.actualOutput || "No output"}</pre>
                                    </>
                                )}

                                {test.error && (
                                    <p className="error-message">
                                        {test.error}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default Results;
