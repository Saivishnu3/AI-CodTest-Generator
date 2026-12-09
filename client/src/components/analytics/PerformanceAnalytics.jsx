import React from "react";
import ReactECharts from "echarts-for-react";
import { motion } from "framer-motion";
 
const PerformanceAnalytics = ({ languageStats }) => {
    const languages = Object.entries(languageStats || {});
 
    const chartLanguages = languages.map(([language]) =>
        language.toUpperCase()
    );
 
    const executionData = languages.map(([, data]) =>
        Number((data.averageExecutionTime * 1000).toFixed(2))
    );
 
    const memoryData = languages.map(([, data]) =>
        Number((data.averageMemoryUsage / 1024).toFixed(2))
    );
 
    const averageExecutionTime =
        languages.reduce(
            (sum, [, data]) => sum + data.averageExecutionTime,
            0
        ) / (languages.length || 1);
 
    const averageMemoryUsage =
        languages.reduce(
            (sum, [, data]) => sum + data.averageMemoryUsage,
            0
        ) / (languages.length || 1);
 
    const chartOptions = {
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
                color: "#b8b2d1"
            }
        },
 
        grid: {
            left: "8%",
            right: "8%",
            bottom: "12%",
            top: "20%",
            containLabel: true
        },
 
        xAxis: {
            type: "category",
            data: chartLanguages,
            axisLine: {
                lineStyle: {
                    color: "#51476d"
                }
            },
            axisLabel: {
                color: "#b8b2d1"
            }
        },
 
        yAxis: {
            type: "value",
            axisLabel: {
                color: "#b8b2d1"
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,0.07)"
                }
            }
        },
 
        series: [
            {
                name: "Execution Time",
                type: "line",
                smooth: true,
                data: executionData,
                symbolSize: 9,
                lineStyle: {
                    width: 3,
                    color: "#a78bfa"
                },
                itemStyle: {
                    color: "#a78bfa"
                },
                areaStyle: {
                    color: "rgba(167,139,250,0.15)"
                }
            },
            {
                name: "Memory Usage",
                type: "line",
                smooth: true,
                data: memoryData,
                symbolSize: 9,
                lineStyle: {
                    width: 3,
                    color: "#22d3ee"
                },
                itemStyle: {
                    color: "#22d3ee"
                }
            }
        ]
    };
 
    return (
<motion.section
            className="performance-analytics-section"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
>
<div className="performance-analytics-header">
<div>
<h2>Execution & Memory Analytics</h2>
<p>
                        Analyze execution speed and memory consumption
                        across programming languages.
</p>
</div>
</div>
 
            <div className="performance-metric-grid">
<div className="performance-metric-card execution-metric">
<span>Average Execution Time</span>
<h3>
                        {averageExecutionTime.toFixed(3)}
<small> sec</small>
</h3>
<p>Across all language groups</p>
</div>
 
                <div className="performance-metric-card memory-metric">
<span>Average Memory Usage</span>
<h3>
                        {(averageMemoryUsage / 1024).toFixed(2)}
<small> MB</small>
</h3>
<p>Across all language groups</p>
</div>
</div>
 
            <div className="performance-chart-card">
                {languages.length === 0 ? (
<div className="language-empty-state">
                        No performance data available yet.
</div>
                ) : (
<ReactECharts
                        option={chartOptions}
                        style={{ height: "350px", width: "100%" }}
                        notMerge={true}
                    />
                )}
</div>
</motion.section>
    );
};
 
export default PerformanceAnalytics;