import {
  Code2,
  FlaskConical,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { getSubmissionHistory } from "../services/api";
import LanguageAnalytics from "../components/analytics/LanguageAnalytics";
import PerformanceAnalytics from "../components/analytics/PerformanceAnalytics";
import AcceptanceAnalytics from "../components/analytics/AcceptanceAnalytics";
import { motion, scale } from "framer-motion";
import DashboardSkeleton from "../components/DashboardSkeleton";

const statContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const statItemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

function Dashboard() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [expandedSubmission, setExpandedSubmission] = useState(null);
  const [selectedRange, setSelectedRange] = useState("all");

  // Fetch submission history from backend
  const fetchHistory = useCallback(async () => {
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
          "Unable to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Calculate dashboard statistics
  const problemsCreated = new Set(
    submissions.map((submission) => submission.problemId?._id).filter(Boolean),
  ).size;

  const testCasesGenerated = submissions.reduce(
    (sum, submission) => sum + (submission.total || 0),
    0,
  );

  const successfulRuns = submissions.filter(
    (submission) => submission.status === "Accepted",
  ).length;

  const pendingTasks = submissions.filter(
    (submission) => submission.status !== "Accepted",
  ).length;

  const acceptedSubmissions = successfulRuns;
  const unsuccessfulSubmissions = pendingTasks;

  const successRate =
    submissions.length > 0
      ? Math.round((acceptedSubmissions / submissions.length) * 100)
      : 0;

  const stats = [
    {
      title: "Problems Created",
      value: problemsCreated,
      icon: Code2,
      color: "purple",
    },
    {
      title: "Test Cases Generated",
      value: testCasesGenerated,
      icon: FlaskConical,
      color: "blue",
    },
    {
      title: "Successfully Runs",
      value: successfulRuns,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      icon: Clock,
      color: "orange",
    },
  ];

  // Search, date filter, and sort submissions

  const filteredSubmissions = submissions

    // Date range filter

    .filter((submission) => {
      if (selectedRange === "all") return true;

      const submissionDate = new Date(submission.createdAt);

      if (Number.isNaN(submissionDate.getTime())) return false;

      const today = new Date();

      const startDate = new Date();

      startDate.setHours(0, 0, 0, 0);

      if (selectedRange === "7") {
        startDate.setDate(today.getDate() - 6);
      } else if (selectedRange === "30") {
        startDate.setDate(today.getDate() - 29);
      }

      return submissionDate >= startDate && submissionDate <= today;
    })

    // Search filter

    .filter((submission) => {
      const problemTitle = String(
        submission.problemId?.title || "",
      ).toLowerCase();

      return problemTitle.includes(searchTerm.toLowerCase());
    })

    // Language filter

    .filter((submission) => {
      return languageFilter === "all" || submission.language === languageFilter;
    })

    // Status filter

    .filter((submission) => {
      return statusFilter === "all" || submission.status === statusFilter;
    })

    // Sorting

    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();

      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  // Date-filtered data for analytics

  const analyticsSubmissions = submissions.filter((submission) => {
    if (selectedRange === "all") return true;

    const submissionDate = new Date(submission.createdAt);

    if (Number.isNaN(submissionDate.getTime())) return false;

    const today = new Date();

    const startDate = new Date();

    startDate.setHours(0, 0, 0, 0);

    if (selectedRange === "7") {
      startDate.setDate(today.getDate() - 6);
    } else if (selectedRange === "30") {
      startDate.setDate(today.getDate() - 29);
    }

    return submissionDate >= startDate && submissionDate <= today;
  });

  // Language-wise analytics
  const languageStats = analyticsSubmissions.reduce((stats, submission) => {
    const language = submission.language?.toLowerCase();

    if (!language) return stats;

    if (!stats[language]) {
      stats[language] = {
        total: 0,
        accepted: 0,
        partiallyAccepted: 0,
        failed: 0,
        executionTimeTotal: 0,
        memoryTotal: 0,
      };
    }

    const current = stats[language];

    current.total++;

    if (submission.status === "Accepted") {
      current.accepted++;
    } else if (submission.status === "Partially Accepted") {
      current.partiallyAccepted++;
    } else {
      current.failed++;
    }

    current.executionTimeTotal += Number(submission.executionTime) || 0;
    current.memoryTotal += Number(submission.memoryUsage) || 0;

    return stats;
  }, {});

  // Calculate averages and acceptance percentages
  Object.values(languageStats).forEach((language) => {
    language.acceptanceRate =
      language.total > 0
        ? Math.round((language.accepted / language.total) * 100)
        : 0;

    language.averageExecutionTime =
      language.total > 0 ? language.executionTimeTotal / language.total : 0;

    language.averageMemoryUsage =
      language.total > 0 ? language.memoryTotal / language.total : 0;
  });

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

      {error && !loading && (
        <motion.div
          className="dashboard-error-state"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="dashboard-error-icon">
            <AlertCircle size={35} />
          </div>

          <h3>Unable to Load Dashboard</h3>

          <p>{error}</p>

          <button className="dashboard-retry-btn" onClick={fetchHistory}>
            <RefreshCw size={17} />
            Try Again
          </button>
        </motion.div>
      )}
      {loading && <DashboardSkeleton />}

      {!loading && (
        <motion.section
          className="stats-grid"
          variants={statContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                className="stat-card"
                key={index}
                variants={statItemVariants}
                whileHover={{
                  y: -6,
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }}
              >
                <div className={`feature-icon ${stat.color}`}>
                  <Icon />
                </div>

                <p>{stat.title}</p>
                <h2>{loading ? "..." : stat.value}</h2>
              </motion.div>
            );
          })}
        </motion.section>
      )}

      {/* Submission Analytics */}

      {/* Date Range Filter */}
      <div className="dashboard-range-filter">
        <div>
          <h3>Analytics Overview</h3>
          <p>View your coding performance over time.</p>
        </div>

        <select
          value={selectedRange}
          onChange={(e) => setSelectedRange(e.target.value)}
          className="dashboard-range-select"
        >
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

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

        {/* New Language Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          {!loading && <LanguageAnalytics languageStats={languageStats} />}
        </motion.div>
      </section>

      {/* New Performance Analytics */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, delay: 0.1 }}
      >
        {!loading && <PerformanceAnalytics languageStats={languageStats} />}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, delay: 0.15 }}
      >
        {!loading && <AcceptanceAnalytics submissions={analyticsSubmissions} />}
      </motion.div>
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
          <motion.div
            className="empty-activity"
            initial={{ opacity: 0, y: 25, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="empty-activity-icon"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Code2 size={42} />
            </motion.div>

            <span className="empty-activity-label">
              YOUR JOURNEY STARTS HERE
            </span>

            <h3>No Submissions Yet</h3>

            <p>
              You haven't submitted any coding solutions yet. Create your first
              problem, write your code, and start tracking your coding
              performance.
            </p>

            <Link to="/" className="empty-activity-btn">
              Start Coding
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        ) : filteredSubmissions.length === 0 ? (
          <p className="empty-state">No matching submissions found.</p>
        ) : (
          <div className="submission-history">
            {filteredSubmissions.map((submission) => (
              <motion.div
                className="submission-item"
                key={submission._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{
                  y: -4,
                  scale: 1.01,
                  transition: { duration: 0.2 },
                }}
                transition={{ duration: 0.4 }}
              >
                <div className="submission-info">
                  <h3>{submission.problemId?.title || "Coding Problem"}</h3>

                  <p>
                    {submission.language?.toUpperCase()} · {submission.passed}/
                    {submission.total} test cases passed
                  </p>

                  <small>
                    {new Date(submission.createdAt).toLocaleString()}
                  </small>
                </div>

                <div
                  className={`submission-status ${
                    submission.status === "Accepted" ? "accepted" : "failed"
                  }`}
                >
                  {submission.status}
                </div>

                <button
                  className="view-details-btn"
                  onClick={() =>
                    setExpandedSubmission(
                      expandedSubmission === submission._id
                        ? null
                        : submission._id,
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
                            <strong>Test Case {test.testCase}</strong>

                            <span className="test-visibility">
                              {test.visibility === "hidden"
                                ? "Hidden"
                                : "Public"}
                            </span>

                            <span
                              className={
                                test.passed ? "test-passed" : "test-failed"
                              }
                            >
                              {test.passed ? "Passed" : "Failed"}
                            </span>
                          </div>

                          {/* Public Test Case Outputs */}
                          {test.visibility === "public" && (
                            <div className="test-result-output">
                              <div className="output-group">
                                <strong>Expected Output</strong>
                                <pre>{test.expectedOutput || "N/A"}</pre>
                              </div>

                              <div className="output-group">
                                <strong>Actual Output</strong>
                                <pre>{test.actualOutput || "N/A"}</pre>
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
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
