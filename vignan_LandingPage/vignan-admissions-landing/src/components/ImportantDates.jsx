import { motion } from 'framer-motion';
import { Phone, Mail } from 'lucide-react';

const ImportantDates = () => {
    const stats = [
        { value: "46", label: "Years of Legacy" },
        { value: "43-Acre", label: "Lush Green Campus" },
        { value: "44 LPA", label: "Highest Package" },
        { value: "45K+", label: "Students" },
        { value: "120+", label: "Smart Classrooms" }
    ];

    return (
        <section id="important-dates" className="section" style={{ background: '#0a2e5c', color: 'white', padding: '2rem 0' }}>
            <div className="container" style={{ maxWidth: '1400px' }}>
                <div className="important-dates-container">

                    {/* Left Side: Statistics Text */}
                    <div className="dates-stats">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-item">
                                <div style={{ textAlign: 'center', padding: '0 1rem' }}>
                                    <h3 className="stat-value">
                                        {stat.value}
                                    </h3>
                                    <p style={{ fontSize: '0.9rem', fontWeight: '500', opacity: 0.9, whiteSpace: 'nowrap', margin: 0 }}>
                                        {stat.label}
                                    </p>
                                </div>
                                {/* Divider (except for last item) */}
                                {index !== stats.length - 1 && (
                                    <div className="stat-divider"></div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Right Side: Admissions Helpline */}
                    <div className="dates-helpline" style={{
                        flex: '0 0 320px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.1)',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.8rem', color: '#facc15', fontWeight: 'bold' }}>Admissions Helpline</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '0.6rem', borderRadius: '8px' }}>
                                <Phone size={16} color="#facc15" />
                                <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>+91 863 2344700</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default ImportantDates;
