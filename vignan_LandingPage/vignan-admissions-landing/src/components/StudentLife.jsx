import { motion } from 'framer-motion';

const activities = [
    { title: "Student Clubs & Societies", desc: "Join technical, cultural, and social clubs like Robotics, Coding, Dance, and Literary Society.", image: "/images/students_group.jpg" },
    { title: "Sports & Fitness", desc: "Participate in inter-university tournaments and enjoy world-class sports facilities.", image: "/images/student_life.jpg" },
    { title: "Arts & Cultural Fests", desc: "Showcase your talent at events like Vignan Mahotsav and cultural nights.", image: "/images/campus_overview.jpg" },
    { title: "International Exposure", desc: "Engage in student exchange programs and global internships.", image: "/images/lab_session.jpg" }
];

const StudentLife = () => {
    return (
        <section id="life" className="section" style={{ background: '#f8fafc' }}>
            <div className="container">
                <div className="section-title">
                    <span>Experience Growth</span>
                    <h2>Student Life at Vignan's University</h2>
                    <p>Experience a vibrant campus culture that fosters growth, innovation, and lifelong friendships.</p>
                </div>

                <div className="activity-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem'
                }}>
                    {activities.map((activity, index) => (
                        <ActivityCard key={index} activity={activity} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const ActivityCard = ({ activity, index }) => (
    <motion.div
        className="glass"
        style={{
            height: '400px',
            borderRadius: '16px',
            overflow: 'hidden',
            position: 'relative',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -10 }}
    >
        <div style={{ height: '60%', overflow: 'hidden' }}>
            <img
                src={activity.image}
                alt={activity.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                className="card-img"
            />
        </div>
        <div className="activity-card-content" style={{ padding: '1.5rem', background: 'white', height: '40%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>{activity.title}</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: '1.5' }}>{activity.desc}</p>
        </div>
    </motion.div>
);

export default StudentLife;
