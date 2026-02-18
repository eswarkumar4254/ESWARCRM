import { motion } from 'framer-motion';

const stats = [
    { number: "45+", label: "Years of Academic Excellence" },
    { number: "95%", label: "Graduation Rate" },
    { number: "15:1", label: "Student-Faculty Ratio" },
    { number: "45+", label: "Academic Programs" },
    { number: "50+ Cr", label: "Annual Research Funding" },
];

const Stats = () => {
    return (
        <section id="stats" className="stats" style={{ position: 'relative', overflow: 'hidden', padding: '6rem 0' }}>
            {/* Background Image with Overlay */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -2 }}>
                <img src="/images/hero_infrastructure.jpg" alt="Background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(10, 46, 92, 0.9)', zIndex: -1 }}></div>

            <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2 }}
                        >
                            <span className="stat-number">{stat.number}</span>
                            <span style={{ fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.9)', fontWeight: '500' }}>{stat.label}</span>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Stats;
