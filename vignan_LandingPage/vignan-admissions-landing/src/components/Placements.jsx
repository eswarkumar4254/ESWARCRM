import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Home, Award, BarChart3, Globe, Briefcase, Zap } from 'lucide-react';

const Placements = () => {
    const stats = [
        { label: "Highest Package", value: "52 LPA", sub: "Dream Offers", icon: <Award className="text-yellow-400" size={24} /> },
        { label: "Average Package", value: "10.2 LPA", sub: "CSE & IT", icon: <TrendingUp className="text-blue-400" size={24} /> },
        { label: "Total Placements", value: "1500+", sub: "Batch 2024", icon: <Users className="text-purple-400" size={24} /> },
        { label: "Unique Offers", value: "1200+", sub: "Top MNCs", icon: <Zap className="text-orange-400" size={24} /> },
        { label: "Recruiting Partners", value: "250+", sub: "Global Reach", icon: <Globe className="text-green-400" size={24} /> },
        { label: "Placement Rate", value: "95%", sub: "Eligible Students", icon: <BarChart3 className="text-pink-400" size={24} /> }
    ];



    return (
        <section id="placements" style={{
            background: '#ffffff',
            padding: '100px 0',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Soft decorative background circles */}
            <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px', background: '#f8fafc', borderRadius: '50%', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: '-5%', left: '2%', width: '300px', height: '300px', background: '#f1f5f9', borderRadius: '50%', zIndex: 0 }} />

            <div className="container" style={{ maxWidth: '1400px', position: 'relative', zIndex: 1 }}>

                <div className="placements-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '80px', alignItems: 'center' }}>

                    {/* Left: Impression Image */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        style={{ position: 'relative' }}
                    >
                        <div style={{
                            position: 'relative',
                            borderRadius: '30px',
                            overflow: 'hidden',
                            boxShadow: '0 30px 60px rgba(0,0,0,0.12)',
                            height: '650px'
                        }}>
                            <img
                                src="/images/students_group.jpg"
                                alt="Successful Students"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            {/* Overlay Card on Image */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                style={{
                                    position: 'absolute',
                                    bottom: '30px',
                                    left: '30px',
                                    right: '30px',
                                    background: 'rgba(255, 255, 255, 0.9)',
                                    backdropFilter: 'blur(10px)',
                                    padding: '25px',
                                    borderRadius: '20px',
                                    border: '1px solid rgba(255,255,255,0.4)',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ background: '#0a2e5c', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                        <Briefcase size={24} />
                                    </div>
                                    <div>
                                        <h4 style={{ margin: 0, color: '#0a2e5c', fontSize: '1.2rem', fontWeight: '800' }}>Industry Ready</h4>
                                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Shaping careers through excellence since 1977.</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* Right: Statistics and Content */}
                    <div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            <span style={{ color: '#dc2626', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '14px' }}>Proven Results</span>
                            <h2 style={{ fontSize: '48px', fontWeight: '900', color: '#0a2e5c', margin: '15px 0 25px 0', lineHeight: '1.2' }}>
                                A Legacy of <br />
                                <span style={{ color: '#dc2626' }}>World-Class Placements</span>
                            </h2>
                            <p style={{ color: '#64748b', fontSize: '1.1rem', lineHeight: '1.7', marginBottom: '40px', maxWidth: '600px' }}>
                                Vignan's University stands at the forefront of career development, consistently delivering exceptional placement outcomes through rigorous training and strong industry ties.
                            </p>
                        </motion.div>

                        <div className="placements-stats-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                            {stats.map((stat, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(0,0,0,0.05)' }}
                                    style={{
                                        background: '#f8fafc',
                                        padding: '25px',
                                        borderRadius: '24px',
                                        border: '1px solid #f1f5f9',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    <div style={{ marginBottom: '15px' }}>{stat.icon}</div>
                                    <div style={{ fontSize: '28px', fontWeight: '800', color: '#0a2e5c' }}>{stat.value}</div>
                                    <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', marginTop: '5px' }}>{stat.label}</div>
                                    <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>{stat.sub}</div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Placements;
