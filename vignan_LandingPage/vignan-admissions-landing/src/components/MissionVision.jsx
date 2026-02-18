import { motion } from 'framer-motion';

const MissionVision = () => {
    return (
        <section className="section" style={{ position: 'relative', overflow: 'hidden', padding: '6rem 0' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -2 }}>
                <img src="/images/library.jpg" alt="Library Background" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(100%) opacity(0.1)' }} />
            </div>

            <div className="container mission-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', position: 'relative', zIndex: 1 }}>
                <Card title="Our Mission" text="To provide high quality academic programmes, training activities, research facilities and opportunities supported by continuous industry - institute interaction aimed at promoting employability and research aptitude among students." color="var(--primary)" />
                <Card title="Our Vision" text="To evolve into a centre of excellence in Science & Technology through creative and innovative practices in teaching - learning, towards promoting academic achievement and research excellence to produce globally competitive professionals." color="var(--accent)" />
                <Card title="Our Values" text="Integrity, innovation, inclusivity, and commitment to student success are at the core of Vignan's University, guiding our pursuit of knowledge and societal impact." color="#10b981" />
            </div>
        </section>
    );
};

const Card = ({ title, text, color }) => (
    <motion.div
        className="glass"
        style={{
            padding: '2.5rem',
            borderRadius: '16px',
            borderTop: `4px solid ${color}`,
            background: 'rgba(255, 255, 255, 0.8)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        whileHover={{ y: -5 }}
    >
        <h3 style={{ color: color, marginBottom: '1rem', fontSize: '1.5rem' }}>{title}</h3>
        <p style={{ fontSize: '1rem', color: '#334155', lineHeight: '1.6' }}>{text}</p>
    </motion.div>
);

export default MissionVision;
