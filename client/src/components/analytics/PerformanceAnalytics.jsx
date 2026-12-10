import React from "react";
import ReactECharts from "echarts-for-react";
import { motion } from "framer-motion";
 
const PerformanceAnalytics = ({ languageStats }) => {
    const languages = Object.entries(languageStats || {});
 
    const totalSubmissions = languages.reduce(
        (sum, [, data]) => sum + data.total,
        0
    );
 
    // Weighted overall averages
    const totalExecutionTime = languages.reduce(
        (sum, [, data]) => sum + data.executionTimeTotal,
        0
    );
 
    const totalMemory = languages.reduce(
        (sum, [, data]) => sum + data.memoryTotal,
        0
    );
 
    const averageExecutionTime = totalSubmissions
        ? totalExecutionTime / totalSubmissions
        : 0;
 
    const averageMemoryUsage = totalSubmissions
        ? totalMemory / totalSubmissions / 1024
        : 0;
 
    const executionData = languages.map(([language, data]) => ({
        name: language.toUpperCase(),
        value: Number((data.averageExecutionTime * 1000).toFixed(2))
    }));
 
    const memoryData = languages.map(([language, data]) => ({
        name: language.toUpperCase(),
        value: Number((data.averageMemoryUsage / 1024).toFixed(2))
    }));
 
    const createChartOptions = (data, color, unit) => ({
        backgroundColor: "transparent",
 
        tooltip: {
            trigger: "item",
            backgroundColor: "#17132b",
            borderColor: color,
            textStyle: {
                color: "#ffffff"
            },
            formatter: (params) =>
                `${params.name}<br/>${params.value} ${unit}`
        },
 
        grid: {
            left: 65,
            right: 30,
            top: 15,
            bottom: 25
        },
 
        xAxis: {
            type: "value",
            axisLabel: {
                color: "#9993b5",
                fontSize: 10
            },
            axisLine: {
                show: false
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,0.07)"
                }
            }
        },
 
        yAxis: {
            type: "category",
            data: data.map((item) => item.name),
            axisLabel: {
                color: "#d5cfee",
                fontSize: 11
            },
            axisLine: {
                show: false
            },
            axisTick: {
                show: false
            }
        },
 
        series: [
            {
                type: "bar",
                data: data.map((item) => item.value),
                barWidth: 18,
                showBackground: true,
                backgroundStyle: {
                    color: "rgba(255,255,255,0.045)",
                    borderRadius: 10
                },
                itemStyle: {
                    color,
                    borderRadius: [0, 8, 8, 0],
                    shadowBlur: 12,
                    shadowColor: `${color}55`
                },
                label: {
                    show: true,
                    position: "right",
                    color: "#e9e5ff",
                    fontSize: 11,
                    formatter: `{c} ${unit}`
                }
            }
        ]
    });
 
    return (
<motion.section
            className="performance-analytics-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{
                y: -4,
                transition: { duration: 0.2 }
            }}
>
<div className="performance-analytics-header">
<div>
<span className="performance-eyebrow">
                        SYSTEM PERFORMANCE
</span>
<h2>Execution & Memory Analytics</h2>
<p>
                        Monitor execution speed and memory consumption
                        across your programming languages.
</p>
</div>
 
                <div className="performance-total-badge">
                    {totalSubmissions} Runs Analyzed
</div>
</div>
 
            <div className="performance-metric-grid">
<motion.div
                    className="performance-metric-card execution-metric"
                    whileHover={{ y: -4 }}
>
<div className="performance-metric-top">
<span className="performance-metric-icon">◷</span>
<span>EXECUTION TIME</span>
</div>
 
                    <h3>
                        {averageExecutionTime.toFixed(3)}
<small> sec</small>
</h3>
 
                    <p>Average time per submission</p>
</motion.div>
 
                <motion.div
                    className="performance-metric-card memory-metric"
                    whileHover={{ y: -4 }}
>
<div className="performance-metric-top">
<span className="performance-metric-icon">▤</span>
<span>MEMORY USAGE</span>
</div>
 
                    <h3>
                        {averageMemoryUsage.toFixed(2)}
<small> MB</small>
</h3>
 
                    <p>Average memory per submission</p>
</motion.div>
</div>
 
            {languages.length === 0 ? (
<div className="performance-empty-state">
<h3>No performance data yet</h3>
<p>
                        Run a coding submission to see execution and memory
                        analytics here.
</p>
</div>
            ) : (
<div className="performance-charts-grid">
<div className="performance-chart-card">
<div className="performance-chart-heading">
<div>
<h3>Execution Speed</h3>
<p>Average execution time by language</p>
</div>
<span className="chart-unit purple-unit">MS</span>
</div>
 
                        <ReactECharts
                            option={createChartOptions(
                                executionData,
                                "#a78bfa",
                                "ms"
                            )}
                            style={{
                                height: `${Math.max(150, languages.length * 65)}px`,
                                width: "100%"
                            }}
                            notMerge={true}
                        />
</div>
 
                    <div className="performance-chart-card">
<div className="performance-chart-heading">
<div>
<h3>Memory Consumption</h3>
<p>Average memory usage by language</p>
</div>
<span className="chart-unit cyan-unit">MB</span>
</div>
 
                        <ReactECharts
                            option={createChartOptions(
                                memoryData,
                                "#22d3ee",
                                "MB"
                            )}
                            style={{
                                height: `${Math.max(150, languages.length * 65)}px`,
                                width: "100%"
                            }}
                            notMerge={true}
                        />
</div>
</div>
            )}
</motion.section>
    );
};
 
export default PerformanceAnalytics;