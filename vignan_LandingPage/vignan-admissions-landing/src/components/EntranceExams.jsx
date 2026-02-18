import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Download, CheckCircle2, HelpCircle, BookOpen, GraduationCap } from 'lucide-react';

const EntranceExams = () => {
    const [activeTab, setActiveTab] = useState('Exams Info');

    const tabs = ['Exams Info', 'Eligibility', 'Syllabus & Pattern', 'Faqs'];

    const examSchedule = [
        { event: 'Last Date of Application Submission', phase1: '10th November 2025', phase2: '2nd January 2026', phase3: 'Yet to be Announced' },
        { event: 'Issue of Online Admit Cards', phase1: '13th to 18th November 2025', phase2: '2nd to 4th January 2026', phase3: 'Yet to be Announced' },
        { event: 'Exam Date of VSAT-2026', phase1: '14th to 20th November 2025', phase2: '3rd to 5th January 2026', phase3: 'Yet to be Announced' },
        { event: 'Exam Date of V-JET-2026', phase1: '14th to 20th November 2025', phase2: '3rd to 5th January 2026', phase3: 'Yet to be Announced' },
        { event: 'Exam Date of V-MAT-2026', phase1: '14th to 20th November 2025', phase2: '3rd to 5th January 2026', phase3: 'Yet to be Announced' },
        { event: 'Exam Date of V-CET-2026', phase1: '14th to 20th November 2025', phase2: '3rd to 5th January 2026', phase3: 'Yet to be Announced' },
        { event: 'Exam Date of V-HAT-2026', phase1: '14th to 20th November 2025', phase2: '3rd to 5th January 2026', phase3: 'Yet to be Announced' },
    ];

    const eligibility = [
        {
            title: 'B.Tech Program',
            desc: '60% in 10+2 (PCM/PCB). Admission via VSAT, JEE-Main, EAMCET or Uni-GAUGE scores. Sports & Cultural merit also considered.',
            image: '/images/work-9_1.jpg'
        },
        {
            title: 'B.Arch Program',
            desc: 'Above 60% marks in 10+2. Candidates must have a valid score in both VSAT and NATA examinations.',
            image: '/images/work-9_2.jpg'
        },
        {
            title: 'B.Pharmacy',
            desc: '60% aggregate in 10+2 with 60% in PCM/PCB group subjects. Qualification in VSAT is mandatory.',
            image: '/images/work-9_3.jpg'
        },
        {
            title: 'BBA / B.Com / LLB',
            desc: '55% and above in 10+2 or equivalent. Selection is based on a Written Test and University Interview.',
            image: '/images/work-9_4.jpg'
        },
        {
            title: 'BCA / BA / B.Sc',
            desc: 'Pass in 10+2 with 55% aggregate. Admission requires qualification in a Written Test and personal Interview.',
            image: '/images/work-9_5.jpg'
        }
    ];

    const syllabusPattern = [
        { subject: 'Mathematics', questions: '30', marks: '30' },
        { subject: 'Physics', questions: '30', marks: '30' },
        { subject: 'Chemistry', questions: '30', marks: '30' },
        { subject: 'English / Aptitude', questions: '30', marks: '30' }
    ];

    const faqs = [
        { q: "What is the mode of VSAT 2026?", a: "VSAT 2026 will be conducted as a Computer Based Test (CBT) across various centers." },
        { q: "Can I apply for multiple phases?", a: "Yes, candidates can appear in multiple phases to improve their scores. The best score will be considered." },
        { q: "Is there any negative marking?", a: "No, there is no negative marking in Vignan's University entrance examinations." },
        { q: "What documents are required for the exam?", a: "Admit card and a valid Govt-issued photo ID proof are mandatory for the examination." }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Exams Info':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="exams-table-container"
                        style={{ overflowX: 'auto' }}
                    >
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            color: 'white',
                            border: '1px solid rgba(255,255,255,0.3)'
                        }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                                    <th style={tableHeaderStyle}>Event</th>
                                    <th style={tableHeaderStyle}>Phase - I</th>
                                    <th style={tableHeaderStyle}>Phase - II</th>
                                    <th style={tableHeaderStyle}>Phase - III</th>
                                </tr>
                            </thead>
                            <tbody>
                                {examSchedule.map((row, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                                        <td style={tableCellStyle}>{row.event}</td>
                                        <td style={tableCellStyle}>{row.phase1}</td>
                                        <td style={tableCellStyle}>{row.phase2}</td>
                                        <td style={tableCellStyle}>{row.phase3}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </motion.div>
                );
            case 'Eligibility':
                return (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="exams-eligibility-container"
                    >
                        {/* Dark Overlay for Readability */}
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,46,92,0.85)', zIndex: 0 }} />

                        <div style={{ position: 'relative', zIndex: 1, flex: 1.5, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h3 style={{ color: '#facc15', fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
                                <GraduationCap size={24} /> Program Eligibility
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {eligibility.map((item, idx) => (
                                    <div key={idx} style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        padding: '12px 20px',
                                        borderRadius: '10px',
                                        borderLeft: '4px solid #facc15',
                                        transition: 'all 0.3s'
                                    }}>
                                        <div style={{ color: 'white', fontWeight: '800', fontSize: '1rem', marginBottom: '2px' }}>{item.title}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', lineHeight: '1.4' }}>{item.desc}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Sidebar - Matches "Quick Facts" style from Syllabus tab */}
                        <div style={{
                            position: 'relative',
                            zIndex: 1,
                            flex: 1,
                            background: 'rgba(0,0,0,0.3)',
                            backdropFilter: 'blur(10px)',
                            padding: '2rem',
                            borderRadius: '20px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.5rem'
                        }}>
                            <h3 style={{ color: '#facc15', fontSize: '1.25rem', fontWeight: '800' }}>Mandatory Documents</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {[
                                    '10+2 Intermediate Marks Memo',
                                    'Birth Certificate / SSC Certificate',
                                    'VSAT / JEE / EAMCET Score Card',
                                    'Character & Conduct Certificate',
                                    'Migration / Transfer Certificate'
                                ].map((doc, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'white', fontSize: '0.9rem' }}>
                                        <div style={{ width: '6px', height: '6px', background: '#facc15', borderRadius: '50%' }} />
                                        <span>{doc}</span>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontStyle: 'italic', margin: 0 }}>
                                    * Original documents must be produced during seat allotment.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                );
            case 'Syllabus & Pattern':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <div className="exams-syllabus-container">
                            <div className="exams-syllabus-col">
                                <h3 style={{ color: '#facc15', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <BookOpen size={20} /> Exam Pattern (CBT)
                                </h3>
                                <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                                    <thead>
                                        <tr style={{ background: 'rgba(255,255,255,0.1)' }}>
                                            <th style={tableCellCompactStyle}>Subject</th>
                                            <th style={tableCellCompactStyle}>Questions</th>
                                            <th style={tableCellCompactStyle}>Marks</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {syllabusPattern.map((item, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                <td style={tableCellCompactStyle}>{item.subject}</td>
                                                <td style={tableCellCompactStyle}>{item.questions}</td>
                                                <td style={tableCellCompactStyle}>{item.marks}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="exams-syllabus-col" style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '12px' }}>
                                <h3 style={{ color: '#facc15', marginBottom: '1.5rem' }}>Quick Facts</h3>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'white' }}>
                                    <li style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                                        <CheckCircle2 size={18} color="#facc15" /> Total Duration: 120 Minutes
                                    </li>
                                    <li style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                                        <CheckCircle2 size={18} color="#facc15" /> Total Marks: 120 Marks
                                    </li>
                                    <li style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                                        <CheckCircle2 size={18} color="#facc15" /> Language: English Only
                                    </li>
                                    <li style={{ display: 'flex', gap: '10px' }}>
                                        <CheckCircle2 size={18} color="#facc15" /> Format: Multiple Choice Questions (MCQ)
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </motion.div>
                );
            case 'Faqs':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        style={{ maxWidth: '800px', margin: '0 auto' }}
                    >
                        {faqs.map((faq, idx) => (
                            <div key={idx} style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '8px' }}>
                                <div style={{ display: 'flex', gap: '15px', color: '#facc15', fontWeight: '700', marginBottom: '0.8rem' }}>
                                    <HelpCircle size={20} />
                                    <span>{faq.q}</span>
                                </div>
                                <p style={{ color: 'rgba(255,255,255,0.8)', paddingLeft: '35px', lineHeight: '1.6' }}>{faq.a}</p>
                            </div>
                        ))}
                    </motion.div>
                );
            default:
                return null;
        }
    };

    return (
        <section id="entrance-exams" style={{ padding: 0 }}>
            {/* Top Banner Section */}
            <div className="exams-banner">
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)' }} />

                <div className="container" style={{ position: 'relative', zIndex: 10 }}>
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        style={{}}
                        className="exams-banner-card"
                    >
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: '#ffffff' }}>VSAT - 2026</h2>
                        <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#facc15', marginBottom: '1rem' }}>
                            VSAT | V-JET | V-MAT | V-CET | V-HAT
                        </h4>
                        <p style={{ fontSize: '0.9rem', marginBottom: '2rem', opacity: 0.9 }}>
                            Online Applications are open for 2026 - 27 AY
                        </p>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button style={{
                                background: '#facc15',
                                color: '#1e293b',
                                border: 'none',
                                padding: '0.8rem 1.5rem',
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                                onClick={() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' })}
                            >
                                APPLY ONLINE <ArrowRight size={16} />
                            </button>
                            <button style={{
                                background: 'transparent',
                                color: '#facc15',
                                border: '2px solid #facc15',
                                padding: '0.8rem 1.5rem',
                                fontWeight: '700',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                BROCHURE DOWNLOAD <Download size={16} />
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Content Section */}
            <div style={{
                background: '#0a2e5c',
                padding: '100px 0',
                position: 'relative',
                overflow: 'hidden',
                minHeight: '700px'
            }}>
                {/* Subtle Background Image Overlay */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: 'url("/images/building_5.jpg")',
                    backgroundSize: 'cover',
                    opacity: 0.1,
                    zIndex: 0
                }} />

                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ color: 'white', fontSize: '3rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px' }}>
                            ENTRANCE EXAMS – 2026
                        </h2>
                    </div>

                    {/* Navigation Tabs */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4rem' }}>
                        <div className="exams-tabs-container">
                            {tabs.map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className="exams-tab-btn"
                                    data-active={activeTab === tab}
                                    style={{
                                        background: activeTab === tab ? '#fff' : 'transparent',
                                        color: activeTab === tab ? '#0a2e5c' : 'white',
                                        boxShadow: activeTab === tab ? '0 10px 20px rgba(0,0,0,0.1)' : 'none'
                                    }}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab Content Area */}
                    <div style={{ minHeight: '400px' }}>
                        <AnimatePresence mode="wait">
                            {renderTabContent()}
                        </AnimatePresence>
                    </div>

                    {/* Dynamic Note for Info Tab */}
                    {activeTab === 'Exams Info' && (
                        <p style={{ color: 'white', fontSize: '0.85rem', marginTop: '2.5rem', opacity: 0.7, fontStyle: 'italic', textAlign: 'center' }}>
                            * VSAT : Vignan's Scholastic Aptitude Test, V-JET : Vignan's Joint Entrance Test, V-MAT : Vignan's Management Admission Test.
                        </p>
                    )}

                    {/* Persistent CTA */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '5rem' }}>
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(29, 78, 216, 0.3)' }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                                background: '#1d4ed8',
                                color: 'white',
                                border: 'none',
                                padding: '1.2rem 4rem',
                                fontWeight: '800',
                                borderRadius: '50px',
                                cursor: 'pointer',
                                fontSize: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                textTransform: 'uppercase',
                                letterSpacing: '1px'
                            }}
                            onClick={() => document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' })}
                        >
                            Start Application Now <ArrowRight size={20} />
                        </motion.button>
                    </div>
                </div>
            </div>
        </section>
    );
};

const tableHeaderStyle = {
    padding: '1.5rem',
    textAlign: 'left',
    fontSize: '1rem',
    fontWeight: '800',
    borderRight: '1px solid rgba(255,255,255,0.1)',
    textTransform: 'uppercase',
    color: '#facc15'
};

const tableCellStyle = {
    padding: '1.2rem 1.5rem',
    fontSize: '0.95rem',
    borderRight: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(0,0,0,0.05)'
};

const tableCellCompactStyle = {
    padding: '1rem 1.5rem',
    fontSize: '0.95rem',
    textAlign: 'left'
};

export default EntranceExams;
