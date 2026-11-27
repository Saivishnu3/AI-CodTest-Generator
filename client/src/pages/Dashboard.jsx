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
                ) : (
                    <div className="submission-history">
                        {submissions.map((submission) => (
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
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Dashboard;