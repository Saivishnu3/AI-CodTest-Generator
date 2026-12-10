import { motion } from "framer-motion";
 
const skeletonItems = [1, 2, 3, 4];
 
function DashboardSkeleton() {
    return (
<div className="dashboard-skeleton">
 
            <div className="skeleton-stats-grid">
                {skeletonItems.map((item) => (
<motion.div
                        key={item}
                        className="skeleton-stat-card"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
>
<div className="skeleton-line short"></div>
<div className="skeleton-line large"></div>
<div className="skeleton-line medium"></div>
</motion.div>
                ))}
</div>
 
            <motion.div
                className="skeleton-analytics"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
>
<div className="skeleton-line medium"></div>
<div className="skeleton-chart"></div>
</motion.div>
 
        </div>
    );
}
 
export default DashboardSkeleton;