import React from "react";
import ReactECharts from "echarts-for-react";
import { motion } from "framer-motion";
 
const AcceptanceAnalytics = ({ submissions = [] }) => {
 
    // Calculate submission status counts
    const accepted = submissions.filter(
        (item) => item.status === "Accepted"
    ).length;
 
    const partiallyAccepted = submissions.filter(
        (item) => item.status === "Partially Accepted"
    ).length;
 
    const failed = submissions.filter(
        (item) => item.status === "Failed"
    ).length;
 
    const total = submissions.length;
 
    const successRate = total
        ? Math.round((accepted / total) * 100)
        : 0;
 
    // Group submissions by date
    const dailyStats = {};
 
    submissions.forEach((submission) => {
        const dateValue = submission.createdAt;
 
        if (!dateValue) return;
 
        const date = new Date(dateValue);
 
        if (Number.isNaN(date.getTime())) return;
 
        const dateKey = date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short"
        });
 
        if (!dailyStats[dateKey]) {
            dailyStats[dateKey] = {
                accepted: 0,
                partiallyAccepted: 0,
                failed: 0,
                timestamp: new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    date.getDate()
                ).getTime()
            };
        }
 
        if (submission.status === "Accepted") {
            dailyStats[dateKey].accepted++;
        } else if (submission.status === "Partially Accepted") {
            dailyStats[dateKey].partiallyAccepted++;
        } else {
            dailyStats[dateKey].failed++;
        }
    });
 
    const sortedDates = Object.entries(dailyStats)
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
 
    const dates = sortedDates.map(([date]) => date);
 
    const trendOptions = {
        backgroundColor: "transparent",
 
        tooltip: {
            trigger: "axis",
            backgroundColor: "#17132b",
            borderColor: "#8b5cf6",
            textStyle: {
                color: "#ffffff"
            }
        },
 
        legend: {
            top: 5,
            textStyle: {
                color: "#b8b2d1",
                fontSize: 11
            }
        },
 
        grid: {
            left: 40,
            right: 20,
            top: 55,
            bottom: 35
        },
 
        xAxis: {
            type: "category",
            boundaryGap: false,
            data: dates,
            axisLabel: {
                color: "#aaa4c5"
            },
            axisLine: {
                lineStyle: {
                    color: "#51476d"
                }
            }
        },
 
        yAxis: {
            type: "value",
            minInterval: 1,
            axisLabel: {
                color: "#aaa4c5"
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,0.07)"
                }
            }
        },
 
        series: [
            {
                name: "Accepted",
                type: "line",
                smooth: true,
                data: sortedDates.map(([, data]) => data.accepted),
                symbolSize: 7,
                lineStyle: {
                    color: "#34d399",
                    width: 3
                },
                itemStyle: {
                    color: "#34d399"
                },
                areaStyle: {
                    color: "rgba(52,211,153,0.10)"
                }
            },
            {
                name: "Partially Accepted",
                type: "line",
                smooth: true,
                data: sortedDates.map(
                    ([, data]) => data.partiallyAccepted
                ),
                symbolSize: 7,
                lineStyle: {
                    color: "#fbbf24",
                    width: 3
                },
                itemStyle: {
                    color: "#fbbf24"
                }
            },
            {
                name: "Failed",
                type: "line",
                smooth: true,
                data: sortedDates.map(([, data]) => data.failed),
                symbolSize: 7,
                lineStyle: {
                    color: "#fb7185",
                    width: 3
                },
                itemStyle: {
                    color: "#fb7185"
                }
            }
        ]
    };
 
    // Overall submission status distribution
    const statusOptions = {
        backgroundColor: "transparent",
 
        tooltip: {
            trigger: "item",
            backgroundColor: "#17132b",
            borderColor: "#8b5cf6",
            textStyle: {
                color: "#ffffff"
            },
            formatter: "{b}: {c} ({d}%)"
        },
 
        series: [
            {
                type: "pie",
                radius: ["65%", "85%"],
                center: ["50%", "50%"],
                avoidLabelOverlap: true,
 
                itemStyle: {
                    borderRadius: 7,
                    borderColor: "#17132b",
                    borderWidth: 4
                },
 
                label: {
                    show: false
                },
 
                data: [
                    {
                        name: "Accepted",
                        value: accepted,
                        itemStyle: { color: "#34d399" }
                    },
                    {
                        name: "Partially Accepted",
                        value: partiallyAccepted,
                        itemStyle: { color: "#fbbf24" }
                    },
                    {
                        name: "Failed",
                        value: failed,
                        itemStyle: { color: "#fb7185" }
                    }
                ]
            }
        ]
    };
 
    return (
<motion.section
            className="acceptance-analytics-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{
                y: -4,
                transition: { duration: 0.2 }
            }}
>
<div className="acceptance-analytics-header">
<div>
<span className="acceptance-eyebrow">
                        SUBMISSION INSIGHTS
</span>
 
                    <h2>Acceptance Analytics</h2>
 
                    <p>
                        Track your coding success and submission
                        performance over time.
</p>
</div>
 
                <div className="acceptance-total-badge">
                    {total} Total Submissions
</div>
</div>
 
            <div className="acceptance-summary-grid">
 
                <motion.div
                    className="acceptance-summary-card accepted-summary"
                    whileHover={{ y: -4 }}
>
<span>Accepted</span>
<h3>{accepted}</h3>
<p>Fully passed submissions</p>
</motion.div>
 
                <motion.div
                    className="acceptance-summary-card partial-summary"
                    whileHover={{ y: -4 }}
>
<span>Partially Accepted</span>
<h3>{partiallyAccepted}</h3>
<p>Some test cases passed</p>
</motion.div>
 
                <motion.div
                    className="acceptance-summary-card failed-summary"
                    whileHover={{ y: -4 }}
>
<span>Failed</span>
<h3>{failed}</h3>
<p>No fully accepted result</p>
</motion.div>
 
            </div>
 
            <div className="acceptance-charts-grid">
 
                <div className="acceptance-chart-card">
<div className="acceptance-chart-heading">
<h3>Acceptance Trends</h3>
<p>Daily submission status history</p>
</div>
 
                    {sortedDates.length === 0 ? (
<div className="acceptance-empty-state">
                            No dated submission history available yet.
</div>
                    ) : (
<ReactECharts
                            option={trendOptions}
                            style={{
                                height: "300px",
                                width: "100%"
                            }}
                            notMerge={true}
                        />
                    )}
</div>
 
                <div className="acceptance-chart-card">
<div className="acceptance-chart-heading">
<h3>Overall Success Rate</h3>
<p>Submission status distribution</p>
</div>
 
                    <div className="acceptance-donut-container">
                        {total === 0 ? (
<div className="acceptance-empty-state">
                                No submissions available yet.
</div>
                        ) : (
<>
<ReactECharts
                                    option={statusOptions}
                                    style={{
                                        height: "250px",
                                        width: "100%"
                                    }}
                                    notMerge={true}
                                />
 
                                <div className="acceptance-donut-center">
<strong>{successRate}%</strong>
<span>Accepted</span>
</div>
</>
                        )}
</div>
</div>
 
            </div>
</motion.section>
    );
};
 
export default AcceptanceAnalytics;