import React from "react";
import ReactECharts from "echarts-for-react";
import { motion } from "framer-motion";
 
const LanguageAnalytics = ({ languageStats }) => {
    const languages = Object.entries(languageStats || {});
 
    const totalSubmissions = languages.reduce(
        (sum, [, data]) => sum + data.total,
        0
    );
 
    const chartData = languages.map(([language, data]) => ({
        name: language.toUpperCase(),
        value: data.total
    }));
 
    const chartOptions = {
        backgroundColor: "transparent",
 
        tooltip: {
            trigger: "item",
            backgroundColor: "#17132b",
            borderColor: "#8b5cf6",
            textStyle: {
                color: "#ffffff"
            },
            formatter: "{b}: {c} submissions ({d}%)"
        },
 
        legend: {
            bottom: "0%",
            left: "center",
            textStyle: {
                color: "#b8b2d1"
            }
        },
 
        series: [
            {
                name: "Languages",
                type: "pie",
                radius: ["48%", "72%"],
                center: ["50%", "43%"],
                avoidLabelOverlap: true,
 
                itemStyle: {
                    borderRadius: 8,
                    borderColor: "#17132b",
                    borderWidth: 4
                },
 
                label: {
                    show: false
                },
 
                emphasis: {
                    scale: true,
                    scaleSize: 10,
                    label: {
                        show: true,
                        color: "#ffffff",
                        fontSize: 15,
                        fontWeight: "bold",
                        formatter: "{b}\n{d}%"
                    }
                },
 
                data: chartData
            }
        ],
 
        color: [
            "#a78bfa",
            "#22d3ee",
            "#f472b6",
            "#fbbf24",
            "#34d399",
            "#fb7185"
        ]
    };
 
    return (
<motion.section
            className="language-analytics-card"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{
                y: -4,
                transition: { duration: 0.2 }
            }}
>
<div className="language-analytics-header">
<div>
<h2>Language Analytics</h2>
<p>Programming language distribution</p>
</div>
 
                <span className="analytics-live-indicator">
<span></span>
                    LIVE DATA
</span>
</div>
 
            {totalSubmissions === 0 ? (
<div className="language-empty-state">
<p>No language submissions available yet.</p>
</div>
            ) : (
<>
<div className="language-chart-container">
<ReactECharts
                            option={chartOptions}
                            style={{ height: "320px", width: "100%" }}
                            notMerge={true}
                        />
 
                        <div className="language-chart-center">
<strong>{totalSubmissions}</strong>
<span>Submissions</span>
</div>
</div>
 
                    <div className="language-details">
                        {languages.map(([language, data], index) => (
<motion.div
                                className="language-detail-item"
                                key={language}
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                    delay: index * 0.1,
                                    duration: 0.4
                                }}
>
<div className="language-detail-name">
<span>{language.toUpperCase()}</span>
<strong>{data.total}</strong>
</div>
 
                                <div className="language-detail-metrics">
<span>
                                        Accepted: {data.accepted}
</span>
<span>
                                        Acceptance: {data.acceptanceRate}%
</span>
</div>
 
                                <div className="language-detail-progress">
<div
                                        style={{
                                            width: `${data.acceptanceRate}%`
                                        }}
></div>
</div>
</motion.div>
                        ))}
</div>
</>
            )}
</motion.section>
    );
};
 
export default LanguageAnalytics;