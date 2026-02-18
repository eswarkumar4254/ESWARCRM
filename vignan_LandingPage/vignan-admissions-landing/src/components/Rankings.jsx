import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, GraduationCap, Microscope, Award, BookOpen, ChevronRight } from 'lucide-react';

const Rankings = () => {
    const categories = [
        { name: "ICMR Research Projects", amount: "289 Lakhs" },
        { name: "State Council Grants", amount: "82 Lakhs" },
        { name: "Royal Academy (UK) Projects", amount: "179 Lakhs" },
        { name: "EU Funded CABCIN Project", amount: "63 Lakhs" }
    ];

    const stats = [
        { value: "500+", label: "Ph.D Research Guides" },
        { value: "25 Cr+", label: "In Research Grants" },
        { value: "320+", label: "Filed & Published Patents" }
    ];

    return (
        <section id="rankings" style={{
            background: '#0a2e5c',
            padding: '100px 0',
            fontFamily: 'Inter, sans-serif',
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background Grain/Texture */}
            <div style={{
                position: 'absolute',
                inset: 0,
                opacity: 0.1,
                backgroundImage: 'url("https://www.transparenttextures.com/patterns/clean-gray-paper.png")',
                pointerEvents: 'none'
            }} />

            <div className="container" style={{ maxWidth: '1400px', position: 'relative', zIndex: 1 }}>

                {/* Top Label & CTA */}
                <div className="rankings-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '60px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ width: '30px', height: '2px', background: 'white', opacity: 0.6 }}></div>
                        <span style={{ fontSize: '0.9rem', fontWeight: '800', letterSpacing: '2px', textTransform: 'uppercase', opacity: 0.8 }}>
                            RESEARCH & INNOVATION
                        </span>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            background: '#f4c430', // Yellow accent for CTA button logic
                            color: '#0a2e5c',
                            padding: '12px 25px',
                            borderRadius: '100px',
                            border: 'none',
                            fontWeight: '800',
                            fontSize: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            boxShadow: '0 10px 25px rgba(244, 196, 48, 0.2)'
                        }}
                    >
                        EXPLORE RESEARCH CAPABILITIES <ArrowUpRight size={18} />
                    </motion.button>
                </div>

                <div className="rankings-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr', gap: '50px', alignItems: 'center' }}>

                    {/* Left: Heading & Categories */}
                    <div>
                        <h2 style={{
                            fontSize: '3.2rem',
                            fontWeight: '900',
                            lineHeight: '1.1',
                            marginBottom: '40px',
                            letterSpacing: '-1px',
                            color: '#FFD700'
                        }}>
                            Leading the search for <br />
                            <span style={{ color: '#ffffffff' }}>Knowledge & Development</span>
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {categories.map((cat, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '15px 0',
                                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <span style={{ fontSize: '1.1rem', fontWeight: '700' }}>{cat.name}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ fontSize: '0.9rem', opacity: 0.6 }}>{cat.amount}</span>
                                        <ArrowUpRight size={18} style={{ opacity: 0.4 }} />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Center: Image */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        style={{
                            position: 'relative'
                        }}
                    >
                        <div style={{
                            borderRadius: '24px',
                            overflow: 'hidden',
                            boxShadow: '0 40px 80px rgba(0,0,0,0.3)',
                            border: '10px solid rgba(255,255,255,0.05)'
                        }}>
                            <img
                                src="images/research image.jpg.jpeg"
                                alt="Vignan Research Excellence"
                                style={{ width: '100%', height: '350px', objectFit: 'cover' }}
                            />
                        </div>

                        {/* 7th Rank Badge Overlay */}
                        <div style={{
                            position: 'absolute',
                            bottom: '30px',
                            left: '30px',
                            background: 'white',
                            color: '#0a2e5c',
                            padding: '15px 25px',
                            borderRadius: '16px',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                        }}>
                            <div style={{ fontWeight: '900', fontSize: '1.2rem' }}>Ranked 7th</div>
                            <div style={{ fontSize: '0.75rem', fontWeight: '700', opacity: 0.8 }}>Nationally by Indian Patent Office</div>
                        </div>
                    </motion.div>

                    {/* Right: Statistics */}
                    <div className="rankings-stats" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + (i * 0.1) }}
                                style={{
                                    paddingBottom: '30px',
                                    borderBottom: i !== stats.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none'
                                }}
                            >
                                <div style={{ fontSize: '3rem', fontWeight: '900', marginBottom: '5px', color: '#f4c430' }}>
                                    {stat.value}
                                </div>
                                <div style={{ fontSize: '1rem', fontWeight: '700', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}

                        {/* Recognition Pills */}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            {['NAAC A+', 'UGC Cat 1', 'ABET'].map((badge, i) => (
                                <span key={i} style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    padding: '5px 15px',
                                    borderRadius: '50px',
                                    fontSize: '0.75rem',
                                    fontWeight: '800'
                                }}>
                                    {badge}
                                </span>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Rankings;

