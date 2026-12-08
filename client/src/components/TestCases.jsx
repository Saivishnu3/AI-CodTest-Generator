
import { FlaskConical } from "lucide-react";

function TestCases({ testCases = [] }) {
    return (
        <div className="testcases-container">
            <h3>
                <FlaskConical size={18} />
                Test Cases
            </h3>

            {testCases.length === 0 ? (
                <p className="empty-message">
                    Test cases will appear here after generation.
                </p>
            ) : (
                testCases.map((test, index) => {
                    const isHidden = test.visibility === "hidden";

                    return (
                        <div className="testcase-card" key={index}>
                            <strong>Test Case {index + 1}</strong>

                            <p>
                                <strong>Visibility:</strong>{" "}
                                {isHidden ? "Hidden" : "Public"}
                            </p>

                            {isHidden ? (
                                <p>
                                    Hidden test case. Input and expected
                                    output are not displayed.
                                </p>
                            ) : (
                                <>
                                    <div>
                                        <strong>Input:</strong>
                                        <pre>{test.input}</pre>
                                    </div>

                                    <div>
                                        <strong>Expected Output:</strong>
                                        <pre>{test.expectedOutput}</pre>
                                    </div>

                                    {test.explanation && (
                                        <p>
                                            <strong>Explanation:</strong>
                                            {test.explanation}
                                        </p>
                                    )}
                                </>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}

export default TestCases;
