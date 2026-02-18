import React, { useEffect, useRef } from 'react';
import { motion, useSpring, useTransform, useInView } from 'framer-motion';
import { Globe, Users, Briefcase, Award } from 'lucide-react';
import Recruiters from './Recruiters';

const Counter = ({ value }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const motionValue = useSpring(0, { stiffness: 50, damping: 20 });

    // Extract number and suffix (e.g., "500+" -> 500, "+")
    const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0;
    const suffix = value.replace(/[0-9]/g, '');
    const isNumber = !isNaN(parseInt(value.charAt(0))); // Check if it starts with a number

    useEffect(() => {
        if (isInView && isNumber) {
            motionValue.set(numericValue);
        }
    }, [isInView, numericValue, motionValue, isNumber]);

    const displayValue = useTransform(motionValue, (latest) => {
        if (!isNumber) return value; // Return original string if not a number (e.g., "Top Tier")
        return `${Math.floor(latest)}${suffix}`;
    });

    return <motion.span ref={ref}>{isNumber ? displayValue : value}</motion.span>;
};

const GlobalNetwork = () => {
    const stats = [
        { label: "International Students", value: "500+", icon: <Users size={24} />, desc: "From over 25 countries across the globe" },
        { label: "Global Academic Partners", value: "45+", icon: <Globe size={24} />, desc: "Collaborations with world-renowned universities" },
        { label: "Recruitment Partners", value: "500+", icon: <Briefcase size={24} />, desc: "Industry connects for global internships" },
        { label: "ABET Accredited", value: "Top Tier", icon: <Award size={24} />, desc: "Global recognition for engineering degrees" }
    ];

    return (
        <div id="global-network" style={{ fontFamily: 'Inter, sans-serif' }}>

            {/* 1. Global Collaboration Banner Section */}
            <section style={{
                position: 'relative',
                padding: '100px 0',
                color: 'white',
                background: 'url(/images/global_bg.jpg) center/cover no-repeat fixed',
                overflow: 'hidden'
            }}>
                {/* Dark Green Overlay */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(9, 3, 62, 0.85)',
                    zIndex: 0
                }} />

                <div className="container" style={{ maxWidth: '1400px', position: 'relative', zIndex: 1, padding: '0 20px' }}>

                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            style={{
                                fontSize: '3.5rem',
                                fontWeight: '900',
                                color: '#ffffff',
                                margin: '0 0 10px 0',
                                letterSpacing: '2px',
                                textTransform: 'uppercase'
                            }}
                        >
                            GLOBAL COLLABORATION
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            style={{
                                fontSize: '1.2rem',
                                color: 'rgba(255,255,255,0.8)',
                                fontStyle: 'italic',
                                fontWeight: '300'
                            }}
                        >
                            Connecting Minds, Creating Future Leaders...
                        </motion.p>
                    </div>

                    {/* Stats Row */}
                    <div className="global-stats-grid">
                        {stats.map((stat, idx) => (
                            <motion.div
                                key={idx}
                                className="global-stat-item"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <div style={{
                                    fontSize: '4rem',
                                    fontWeight: '800',
                                    color: '#ffffff',
                                    lineHeight: '1',
                                    marginBottom: '10px'
                                }}>
                                    <Counter value={stat.value} />
                                </div>
                                <div style={{
                                    fontSize: '1rem',
                                    fontWeight: '700',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                    color: 'rgba(255,255,255,0.9)'
                                }}>
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                </div>
            </section>

            {/* Our Top Recruitment Partners Section */}
            <Recruiters />

        </div>
    );
};

export default GlobalNetwork;
