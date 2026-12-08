import {
    Code2,
    FlaskConical,
    CheckCircle2,
    Clock,
    ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { getSubmissionHistory } from "../services/api";

function Dashboard() {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [languageFilter, setLanguageFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("newest");
    const [expandedSubmission, setExpandedSubmission] = useState(null);

    // Fetch submission history from backend
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getSubmissionHistory();

                if (!response.success) {
                    throw new Error("Failed to fetch submission history.");
                }

                setSubmissions(response.data || []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    // Calculate dashboard statistics
    const problemsCreated = new Set(
        submissions
            .map(submission => submission.problemId?._id)
            .filter(Boolean)
    ).size;

    const testCasesGenerated = submissions.reduce(
        (sum, submission) => sum + (submission.total || 0),
        0
    );

    const successfulRuns = submissions.filter(
        submission => submission.status === "Accepted"
    ).length;

    const pendingTasks = submissions.filter(
        submission => submission.status !== "Accepted"
    ).length;

    const acceptedSubmissions = successfulRuns;
    const unsuccessfulSubmissions = pendingTasks;

    const successRate = submissions.length > 0
        ? Math.round((acceptedSubmissions / submissions.length) * 100)
        :0;

    // Language-wise statistics 
    const languageStats = submissions.reduce((stats, submission) => {
        const language = submission.language?.toUpperCase() || "UNKNOWN";

        stats[language] = (stats[language] || 0) + 1;

        return stats;
    }, {});

    // Search, filter, and sort submissions
    const filteredSubmissions = submissions
        .filter((submission) => {
            const problemTitle = String(submission.problemId?.title || "").toLowerCase();

            return problemTitle.includes(searchTerm.toLowerCase());
        })
        .filter((submission) => {
            return (
                languageFilter === "all" || 
                submission.language === languageFilter
            );
        })
        .filter((submission) => {
            return (
                statusFilter === "all" || 
                submission.status === statusFilter
            );
        })

        .sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();

            return sortOrder === "newest"
            ? dateB - dateA
            : dateA - dateB;
        });

    const stats = [
        {
            title: "Problems Created",
            value: problemsCreated,
            icon: Code2,
            color: "purple"
        },
        {
            title: "Test Cases Generated",
            value: testCasesGenerated,
            icon: FlaskConical,
            color: "blue"
        },
        {
            title: "Successfully Runs",
            value: successfulRuns,
            icon: CheckCircle2,
            color: "green"
        },
        {
            title: "Pending Tasks",
            value: pendingTasks,
            icon: Clock,
            color: "orange"
        }
    ];

    return (
        <main className="page-container dashboard-page">

            <div className="dashboard-heading">
                <div>
                    <span className="section-label">OVERVIEW</span>
                    <h1>Dashboard</h1>
                    <p>Monitor your coding assessment activity.</p>
                </div>

                <Link to="/" className="primary-btn">
                    New Problem <ArrowRight size={18} />
                </Link>
            </div>

            {error && (
                <div className="error-message">
                    <p>{error}</p>
                </div>
            )}

            <section className="stats-grid">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;

                    return (
                        <div className="stat-card" key={index}>
                            <div className={`feature-icon ${stat.color}`}>
                                <Icon />
                            </div>

                            <p>{stat.title}</p>
                            <h2>{loading ? "..." : stat.value}</h2>
                        </div>
                    );
                })}
            </section>

            {/* Submission Analytics */}

                
<section className="analytics-grid">

    {/* Submission Performance */}
    <div className="analytics-card performance-card">
        <h2>Submission Performance</h2>
        <p className="analytics-description">
            Your overall coding submission success rate.
        </p>

        <div className="performance-content">
            <div className="success-rate">
                <h3>{loading ? "..." : `${successRate}%`}</h3>
                <span>Success Rate</span>
            </div>

            <div className="performance-details">
                <div>
                    <span className="dot accepted-dot"></span>
                    <span>Accepted</span>
                    <strong>{loading ? "..." : acceptedSubmissions}</strong>
                </div>

                <div>
                    <span className="dot failed-dot"></span>
                    <span>Unsuccessful</span>
                    <strong>{loading ? "..." : unsuccessfulSubmissions}</strong>
                </div>
            </div>
        </div>

        <div className="progress-track">
            <div
                className="progress-fill"
                style={{ width: `${successRate}%` }}
            ></div>
        </div>
    </div>

    {/* Language Statistics */}
    <div className="analytics-card language-card">
        <h2>Language Statistics</h2>
        <p className="analytics-description">
            Submissions by programming language.
        </p>

        {loading ? (
            <p>Loading language statistics...</p>
        ) : Object.keys(languageStats).length === 0 ? (
            <p>No language statistics available yet.</p>
        ) : (
            <div className="language-list">
                {Object.entries(languageStats).map(([language, count]) => (
                    <div className="language-item" key={language}>
                        <div className="language-info">
                            <span>{language}</span>
                            <strong>{count}</strong>
                        </div>

                        <div className="language-progress">
                            <div
                                className="language-progress-fill"
                                style={{
                                    width: `${(count / submissions.length) * 100}%`
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>

</section>

            <section className="activity-card">
                <h2>Recent Activity</h2>

                {/* Search and Filter Controls */}

                <div className="activity-filters">

                    <input 
                        type="text"
                        className="activity-search"
                        placeholder="Search by problem title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select 
                        className="filter-select"
                        value={languageFilter}
                        onChange={(e) => setLanguageFilter(e.target.value)}
                    >
                        <option value="all">All Languages</option>
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                    </select>

                    <select 
                        className="filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Partially Accepted">Partially Accepted</option>
                        <option value="Failed">Failed</option>
                    </select>

                    <select 
                        className="filter-select"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>

                {loading ? (
                    <div className="empty-activity">
                        <p>Loading submission history...</p>
                    </div>
                ) : submissions.length === 0 ? (
                    <div className="empty-activity">
                        <Code2 size={35} />
                        <h3>No activity yet</h3>
                        <p>
                            Start by creating your first coding problem.
                        </p>

                        <Link to="/" className="secondary-btn">
                            Create a Problem
                        </Link>
                    </div>
                ) : filteredSubmissions.length === 0 ? (
                    <p className="empty-state">
                        No matching submissions found.
                    </p>
                ) : (
                    <div className="submission-history">
                        {filteredSubmissions.map((submission) => (
                            <div className="submission-item" key={submission._id}>
                                <div className="submission-info">
                                    <h3>
                                        {submission.problemId?.title ||
                                            "Coding Problem"}
                                    </h3>

                                    <p>
                                        {submission.language?.toUpperCase()} ·{" "}
                                        {submission.passed}/{submission.total} test cases passed
                                    </p>

                                    <small>
                                        {new Date(
                                            submission.createdAt
                                        ).toLocaleString()}
                                    </small>
                                </div>

                                <div className={`submission-status ${
                                    submission.status === "Accepted"
                                        ? "accepted"
                                        : "failed"
                                }`}>
                                    {submission.status}
                                </div>

                                <button 
                                className="view-details-btn"
                                onClick={() => 
                                    setExpandedSubmission(
                                        expandedSubmission === submission._id
                                        ? null
                                        : submission._id
                                    )
                                }
                                >   
                                    {expandedSubmission === submission._id
                                        ? "Hide Details"
                                        : "View Details"}  
                                </button>

                                {/* NEW TEST CASE DETAILS */}
                                {expandedSubmission === submission._id && (
                                    <div className="submission-details">
 
    {/* Submission Performance */}
<h4>Submission Performance</h4>
 
    <div className="performance-metrics">
 
        <div className="performance-card">
<span>Execution Time</span>
<strong>
                {Number(submission.executionTime) > 0
                    ? `${Number(submission.executionTime).toFixed(3)} s`
                    : "N/A"}
</strong>
</div>
 
        <div className="performance-card">
<span>Memory Usage</span>
<strong>
                {Number(submission.memoryUsage) > 0
                    ? `${(Number(submission.memoryUsage) / 1024).toFixed(2)} MB`
                    : "N/A"}
</strong>
</div>
 
    </div>
 
    <h4>Test Case Results</h4>

                                        <div className="test-results-list">
                                            {submission.testResults?.map((test, index) => (
                                                <div className="test-result-item" key={index}> 
                                                    {/* Test Case Header */}

                                                    <div className="test-result-header">
                                                        <strong>
                                                            Test Case {test.testCase}
                                                        </strong>

                                                        <span className="test-visibility">
                                                            {test.visibility === "hidden" ? "Hidden" : "Public"}
                                                        </span>

                                                        <span className={test.passed ? "test-passed" : "test-failed" }>
                                                            {test.passed ? "Passed" : "Failed"}
                                                        </span>
                                                    </div>

                                                    {/* Public Test Case Outputs */}
                                                        {test.visibility === "public" && (
                                                            <div className="test-result-output">

                                                                <div className="output-group">
                                                                    <strong>Expected Output</strong>
                                                                    <pre>{test.expectedOutput || "N/A" }</pre>
                                                                </div>

                                                                <div className="output-group">
                                                                    <strong>Actual Output</strong>
                                                                    <pre>{test.actualOutput || "N/A" }</pre>
                                                                </div>

                                                                    {test.error && (
                                                                        <p className="test-error">
                                                                            Error: {test.error}
                                                                        </p>
                                                                    )}

                                                            </div>
                                                        )}

                                                </div>
                                            ))}

                                        </div>
                    </div>
                )}

                </div>
                        ))}
            </div>
                )}
            </section>
            
        </main>
    );

}


export default Dashboard;