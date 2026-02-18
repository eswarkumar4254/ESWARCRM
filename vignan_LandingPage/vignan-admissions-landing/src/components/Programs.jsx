import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, ArrowRight, MapPin, ChevronRight, BookOpen } from 'lucide-react';

const Programs = () => {
    const [selectedCampus, setSelectedCampus] = useState('Guntur');
    const [expandedCategory, setExpandedCategory] = useState('Engineering'); // Initially expand Engineering
    const [showAllPrograms, setShowAllPrograms] = useState(false);

    const campuses = ['Guntur', 'Hyderabad'];

    const disciplines = [
        { id: 'Engineering', name: 'Engineering', count: 24 },
        { id: 'Management', name: 'Management', count: 12 },
        { id: 'Science', name: 'Science', count: 8 },
        { id: 'Pharmacy', name: 'Pharmacy', count: 6 },
        { id: 'Law', name: 'Law', count: 4 },
        { id: 'Arts', name: 'Arts & Humanities', count: 10 }
    ];

    const programData = {
        'Guntur': {
            'Engineering': [
                { title: 'B.Tech - Artificial Intelligence & Data Science (AI&DS)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Computer Science & Engineering (CSE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - CSE (Artificial Intelligence & Machine Learning)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - CSE (Cyber Security)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Information Technology (IT)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Electronics & Communication Engineering (ECE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - ECE (VLSI Design)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Electrical & Electronics Engineering (EEE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Mechanical Engineering (ME)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Civil Engineering (CE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Biotechnology (BT)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Bioinformatics', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Food Technology (FT)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Chemical Engineering', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Textile Technology', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Agriculture Engineering', duration: '4 Years', type: 'Undergraduate' },
                { title: 'M.Tech - Computer Science & Engineering', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - VLSI Design', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Embedded Systems', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Power Electronics & Drives', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Structural Engineering', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Farm Machinery', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Food Processing Technology', duration: '2 Years', type: 'Postgraduate' },
                { title: 'Ph.D in Engineering', duration: '3+ Years', type: 'Doctoral' }
            ],
            'Management': [
                { title: 'Bachelor of Business Administration (BBA)', duration: '3 Years', type: 'Undergraduate' },
                { title: 'BBA + MBA (Integrated)', duration: '5 Years', type: 'Integrated' },
                { title: 'MBA - Marketing', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Finance', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Human Resource Management', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Operations Management', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Business Analytics', duration: '2 Years', type: 'Postgraduate' },
                { title: 'Ph.D in Management', duration: '3+ Years', type: 'Doctoral' }
            ],
            'Science': [
                { title: 'B.Sc - Mathematics, Statistics & Computer Science', duration: '3 Years', type: 'Undergraduate' },
                { title: 'B.Sc - Data Science', duration: '3 Years', type: 'Undergraduate' },
                { title: 'B.Sc - Agriculture (Hons)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'M.Sc - Chemistry', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Sc - Organic Chemistry', duration: '2 Years', type: 'Postgraduate' },
                { title: 'Ph.D in Sciences', duration: '3+ Years', type: 'Doctoral' }
            ],
            'Pharmacy': [
                { title: 'B.Pharmacy', duration: '4 Years', type: 'Undergraduate' },
                { title: 'Ph.D in Pharmacy', duration: '3+ Years', type: 'Doctoral' }
            ],
            'Law': [
                { title: 'BA L.L.B (Hons)', duration: '5 Years', type: 'Integrated' },
                { title: 'BBA L.L.B (Hons)', duration: '5 Years', type: 'Integrated' }
            ],
            'Arts': [
                { title: 'BA - Civil Services Integrated', duration: '3 Years', type: 'Undergraduate' },
                { title: 'MA - English', duration: '2 Years', type: 'Postgraduate' },
                { title: 'Ph.D in English', duration: '3+ Years', type: 'Doctoral' }
            ]
        },
        'Hyderabad': {
            'Engineering': [
                { title: 'B.Tech - Computer Science & Engineering (CSE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - CSE (Artificial Intelligence & Machine Learning)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - CSE (Data Science)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - CSE (Cyber Security)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Computer Science & Business Systems (CSBS)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Artificial Intelligence & Data Science', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Information Technology (IT)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Electronics & Communication Engineering (ECE)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - ECE (Embedded Systems)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - ECE (VLSI Design)', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Civil Engineering', duration: '4 Years', type: 'Undergraduate' },
                { title: 'B.Tech - Mechanical Engineering', duration: '4 Years', type: 'Undergraduate' },
                { title: 'M.Tech - Computer Science & Engineering', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - VLSI Design', duration: '2 Years', type: 'Postgraduate' },
                { title: 'M.Tech - Embedded Systems', duration: '2 Years', type: 'Postgraduate' }
            ],
            'Management': [
                { title: 'Bachelor of Business Administration (BBA)', duration: '3 Years', type: 'Undergraduate' },
                { title: 'BBA - Business Analytics', duration: '3 Years', type: 'Undergraduate' },
                { title: 'BBA - Digital Marketing', duration: '3 Years', type: 'Undergraduate' },
                { title: 'MBA - Marketing', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Finance', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Human Resource Management', duration: '2 Years', type: 'Postgraduate' },
                { title: 'MBA - Operations Management', duration: '2 Years', type: 'Postgraduate' }
            ],
            'Science': [
                { title: 'B.Sc - Data Science', duration: '3 Years', type: 'Undergraduate' }
            ],
            'Pharmacy': [],
            'Law': [],
            'Arts': []
        }
    };

    const toggleCategory = (category) => {
        if (expandedCategory !== category) {
            setShowAllPrograms(false);
        }
        setExpandedCategory(expandedCategory === category ? null : category);
    };

    return (
        <section id="programs" style={{
            background: '#ffffff',
            padding: '80px 0',
            position: 'relative',
            fontFamily: 'Instrument Sans, sans-serif'
        }}>
            <div className="container programs-container" style={{ maxWidth: '1400px' }}>

                {/* Left Container: Information */}
                <div style={{ paddingRight: '40px' }}>



                    <h2 className="programs-heading" style={{ fontWeight: '800', color: '#0f172a', lineHeight: '1.1', marginBottom: '30px', letterSpacing: '-1px' }}>
                        Programs Offered
                    </h2>
                    {/* Stats Row */}
                    <div className="programs-stats">
                        {[
                            { label: 'Campuses', value: '02' },
                            { label: 'Programs', value: '45+' },
                            { label: 'Standards', value: 'Global' }
                        ].map((stat, i) => (
                            <div key={i}>
                                <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#0f172a', lineHeight: '1' }}>{stat.value}</div>
                                <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginTop: '10px', letterSpacing: '0.5px' }}>{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#475569', marginBottom: '30px', marginTop: '-40px' }}>
                        Vignan’s University offers a wide range of Undergraduate, Postgraduate, and Doctoral programs across Engineering, Management, Sciences, Humanities, and Emerging Technologies. Each program is designed with a strong focus on <strong style={{ color: '#0f172a' }}>industry relevance, innovation, and global competencies.</strong>
                    </p>

                    <div>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ width: '4px', height: '24px', background: '#00008B', borderRadius: '4px', display: 'block' }}></span>
                            Key Highlights
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                            {[
                                "Curricula designed following Outcome-Based Education (OBE).",
                                "Flexible Choice Based Credit System (CBCS) for personalized learning.",
                                "Integration of industry projects, internships, and hands-on labs.",
                                "Global exposure through international collaborations and immersions.",
                                "Continuous updates to align with emerging market trends."
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', gap: '15px', alignItems: 'start' }}>
                                    <div style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        background: '#f0f9ff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        marginTop: '2px'
                                    }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0369a1' }}></div>
                                    </div>
                                    <span style={{ fontSize: '1rem', lineHeight: '1.6', color: '#334155', fontWeight: '500' }}>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Container: Interactive Program Selector (Clean Light Design) */}
                <div style={{ position: 'sticky', top: '30px', padding: '10px' }}>

                    {/* Campus Selector Toggle */}
                    <div style={{
                        display: 'flex',
                        background: '#fff',
                        padding: '6px',
                        borderRadius: '50px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                        marginBottom: '30px',
                        justifyContent: 'center'
                    }}>
                        {campuses.map(campus => (
                            <button
                                key={campus}
                                onClick={() => setSelectedCampus(campus)}
                                style={{
                                    flex: 1,
                                    padding: '12px 20px',
                                    borderRadius: '40px',
                                    border: 'none',
                                    fontSize: '0.95rem',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    background: selectedCampus === campus ? '#00008B' : 'transparent',
                                    color: selectedCampus === campus ? '#fff' : '#64748b',
                                    transition: 'all 0.3s ease',
                                    boxShadow: selectedCampus === campus ? '0 4px 12px rgba(0, 0, 139, 0.2)' : 'none',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}
                            >
                                {campus}
                            </button>
                        ))}
                    </div>

                    <div style={{ paddingLeft: '10px', display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                        <div style={{ height: '2px', flex: 1, background: 'linear-gradient(90deg, #e2e8f0 0%, transparent 100%)' }}></div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#94a3b8', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
                            {selectedCampus}
                        </h3>
                    </div>

                    {/* Categories Accordion */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {disciplines.map((discipline) => {
                            const programs = programData[selectedCampus][discipline.id] || [];
                            const visiblePrograms = showAllPrograms ? programs : programs.slice(0, 5);
                            if (programs.length === 0) return null;
                            const isExpanded = expandedCategory === discipline.id;

                            return (
                                <div key={discipline.id} style={{
                                    background: '#fff',
                                    borderRadius: '12px',
                                    border: isExpanded ? '1px solid #00008B' : '1px solid #f1f5f9',
                                    boxShadow: isExpanded ? '0 10px 30px rgba(0, 0, 139, 0.08)' : '0 4px 6px rgba(0,0,0,0.02)',
                                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                                    transform: isExpanded ? 'translateX(5px)' : 'translateX(0)'
                                }}>
                                    <button
                                        onClick={() => toggleCategory(discipline.id)}
                                        style={{
                                            width: '100%',
                                            padding: '18px 24px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            background: isExpanded ? '#f8fafc' : 'transparent',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '1.1rem',
                                            fontWeight: '700',
                                            color: isExpanded ? '#00008B' : '#334155',
                                            transition: 'all 0.2s',
                                            borderTopLeftRadius: '12px',
                                            borderTopRightRadius: '12px',
                                            borderBottomLeftRadius: isExpanded ? '0' : '12px',
                                            borderBottomRightRadius: isExpanded ? '0' : '12px'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                            {/* Custom Icon Placeholder */}
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '8px',
                                                background: isExpanded ? '#00008B' : '#f1f5f9',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                transition: 'all 0.3s'
                                            }}>
                                                <BookOpen size={16} color={isExpanded ? '#fff' : '#64748b'} />
                                            </div>
                                            <span>{discipline.name}</span>
                                        </div>
                                        <ChevronRight size={18} color={isExpanded ? '#00008B' : '#cbd5e1'} style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }} />
                                    </button>

                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <div style={{ padding: '0 24px 24px 24px', background: '#f8fafc', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}>
                                                    <div style={{ height: '1px', width: '100%', background: '#e2e8f0', marginBottom: '15px' }}></div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        {visiblePrograms.map((prog, idx) => (
                                                            <div key={idx} style={{
                                                                padding: '10px 14px',
                                                                borderRadius: '6px',
                                                                fontSize: '0.9rem',
                                                                color: '#475569',
                                                                display: 'flex',
                                                                alignItems: 'start',
                                                                gap: '10px',
                                                                transition: 'background 0.2s',
                                                                cursor: 'default',
                                                                lineHeight: '1.5'
                                                            }}
                                                                onMouseOver={(e) => {
                                                                    e.currentTarget.style.background = '#fff';
                                                                    e.currentTarget.style.color = '#00008B';
                                                                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.03)';
                                                                }}
                                                                onMouseOut={(e) => {
                                                                    e.currentTarget.style.background = 'transparent';
                                                                    e.currentTarget.style.color = '#475569';
                                                                    e.currentTarget.style.boxShadow = 'none';
                                                                }}
                                                            >
                                                                <div style={{ marginTop: '6px', width: '6px', height: '6px', borderRadius: '50%', background: '#FFD700', flexShrink: 0 }} />
                                                                <span style={{ fontWeight: '500' }}>{prog.title}</span>
                                                            </div>
                                                        ))}

                                                        {programs.length > 5 && (
                                                            <button
                                                                onClick={() => setShowAllPrograms(!showAllPrograms)}
                                                                style={{
                                                                    marginTop: '10px',
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: '#00008B',
                                                                    fontSize: '0.85rem',
                                                                    fontWeight: '700',
                                                                    cursor: 'pointer',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    padding: '5px 14px',
                                                                    alignSelf: 'flex-start'
                                                                }}
                                                            >
                                                                {showAllPrograms ? 'View Less' : 'View More'}
                                                                <ChevronRight size={14} style={{ transform: showAllPrograms ? 'rotate(-90deg)' : 'rotate(90deg)', transition: 'transform 0.2s' }} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </div>
        </section>
    );
};
export default Programs;
