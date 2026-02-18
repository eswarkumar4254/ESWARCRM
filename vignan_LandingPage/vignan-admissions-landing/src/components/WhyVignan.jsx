import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

const WhyVignan = () => {
    const [activeTab, setActiveTab] = useState(0);

    const features = [
        {
            title: "Accreditations & Rankings",
            icon: "🏆",
            image: "/images/building_1.jpg",
            items: [
                "NAAC A+ Grade & NIRF Top Ranked",
                "UGC Category-1 University Status"
            ]
        },
        {
            title: "Campus & Infrastructure",
            icon: "🌿",
            image: "/images/campus_overview.jpg",
            items: [
                "Lush Green & Eco-Friendly Campus",
                "State-of-the-art Digital Infrastructure",
                "Ragging-Free & Safe Campus Life"
            ]
        },
        {
            title: "Academic Framework",
            icon: "🎓",
            image: "/images/library.jpg",
            items: [
                "Flexible Academic Curriculum (CBCS)",
                "Interdisciplinary Learning Approach",
                "Semester Readiness Program",
                "Holistic Value-Based Education"
            ]
        },
        {
            title: "Research & Innovation",
            icon: "🔬",
            image: "/images/footer_bg.jpg",
            items: [
                "Advanced Research & Innovation Labs",
                "Eminent Faculty with Research Focus"
            ]
        },
        {
            title: "Career & Placements",
            icon: "💼",
            image: "/images/students_group.jpg",
            items: [
                "100% Placement for Eligible Students",
                "Skill Development & Career Building",
                "Industry-Standard Hands-on Learning",
                "Project-Based Experiential Pedagogy",
                "Skill-Oriented Training Centres"
            ]
        },
        {
            title: "Global Exposure",
            icon: "🌍",
            image: "/images/global_bg.jpg",
            items: [
                "Global Certifications & Immersion Programs"
            ]
        },
        {
            title: "Student Life",
            icon: "🤝",
            image: "/images/student_life.jpg",
            items: [
                "Active Student Hub (SAC) & Clubs",
                "Comprehensive Student Support System"
            ]
        },
        {
            title: "Scholarships",
            icon: "🎖️",
            image: "/images/work-9_5.jpg",
            items: [
                "Merit-Based Scholarships & Grants",
                "Strong Alumni Network Worldwide"
            ]
        }
    ];

    return (
        <section id="why-vignan" style={{
            position: 'relative',
            padding: '80px 0',
            background: '#0a2e5c', // Deep blue matching the image
            color: 'white',
            overflow: 'hidden',
            fontFamily: '"Inter", sans-serif'
        }}>
            {/* Background elements to mimic depth if needed, strictly keeping it clean blue per image */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.1), transparent 70%)',
                zIndex: 0
            }} />

            <div className="container" style={{ position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>

                {/* Title */}
                <motion.h2
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{
                        textAlign: 'center',
                        fontSize: '2.5rem',
                        fontWeight: '900',
                        marginBottom: '50px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        color: '#FFD700'
                    }}
                >
                    WHY STUDY AT VIGNAN'S UNIVERSITY?
                </motion.h2>

                {/* Tabs / Pills Navigation */}
                <div className="tab-buttons" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '40px'
                }}>
                    {features.map((feature, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveTab(idx)}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '50px',
                                background: activeTab === idx ? '#ffffff' : 'rgba(255, 234, 9, 0.1)',
                                color: activeTab === idx ? '#0a2e5c' : '#ffffff',
                                border: activeTab === idx ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
                                fontSize: '0.95rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                backdropFilter: 'blur(5px)'
                            }}
                        >
                            {feature.title}
                        </button>
                    ))}
                </div>

                {/* Content Area - Glassmorphism Card */}
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(12px)',
                        borderRadius: '20px',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        padding: '40px',
                        minHeight: '300px',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                    }}
                >
                    <div className="why-vignan-content-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '20px',
                        alignItems: 'center'
                    }}>
                        {/* Left Side: Content List */}
                        <div>
                            <h3 style={{
                                fontSize: '2rem',
                                fontWeight: '800',
                                marginBottom: '30px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px',
                                color: '#FFD700'
                            }}>
                                {features[activeTab].title}
                            </h3>

                            <div style={{ display: 'grid', gap: '20px' }}>
                                {features[activeTab].items.map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '15px',
                                            padding: '15px 20px',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            borderRadius: '12px',
                                            border: '1px solid rgba(255, 255, 255, 0.1)'
                                        }}
                                    >
                                        <CheckCircle2 size={24} color="#4ade80" />
                                        <span style={{ fontSize: '1.1rem', fontWeight: '500', lineHeight: '1.4' }}>
                                            {item}
                                        </span>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Right Side: Dynamic Image */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5 }}
                                style={{
                                    width: '100%',
                                    height: '350px',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                                    border: '4px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                <img
                                    src={features[activeTab].image}
                                    alt={features[activeTab].title}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </motion.div>
                        </div>
                    </div>
                </motion.div>

            </div>
        </section>
    );
};

export default WhyVignan;
