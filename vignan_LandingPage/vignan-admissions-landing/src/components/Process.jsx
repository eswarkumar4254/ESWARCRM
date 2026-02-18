import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { UserPlus, CreditCard, User, GraduationCap, Upload, Calendar, ClipboardCheck } from 'lucide-react';

const Process = () => {
    const [isMobile, setIsMobile] = useState(false);
    const containerRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start center", "end center"]
    });

    const scaleY = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 992);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const steps = [
        {
            icon: <UserPlus size={20} />,
            title: 'Step 1: Registration',
            description: 'Create your account and start your journey with us',
            color: '#3b82f6'
        },
        {
            icon: <CreditCard size={20} />,
            title: 'Step 2: Payment',
            description: 'Complete the secure payment process for your application',
            color: '#f59e0b'
        },
        {
            icon: <User size={20} />,
            title: 'Step 3: Personal Student Information',
            description: 'Provide your personal details accurately',
            color: '#ef4444'
        },
        {
            icon: <GraduationCap size={20} />,
            title: 'Step 4: Educational Information',
            description: 'Add your academic background and qualifications',
            color: '#06b6d4'
        },
        {
            icon: <Upload size={20} />,
            title: 'Step 5: Document Upload (For PhD Programme)',
            description: 'Securely upload your required documents',
            color: '#10b981'
        },
        {
            icon: <Calendar size={20} />,
            title: 'Step 6: Exam Schedule',
            description: 'Select your preferred slot for the entrance exam',
            color: '#8b5cf6'
        },
        {
            icon: <ClipboardCheck size={20} />,
            title: 'Step 7: Review and Submit',
            description: 'Confirm all details and complete your application',
            color: '#6366f1'
        }
    ];

    return (
        <section id="process" className="section" style={{ background: '#fff', padding: '6rem 0' }}>
            <div className="container" style={{ maxWidth: '1400px' }}>
                <div className="process-content-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '6rem',
                    alignItems: 'start'
                }}>

                    {/* Left Side: Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h4 style={{ color: '#dc2626', fontWeight: '700', fontSize: '1.2rem', marginBottom: '1rem' }}>
                            B.TECH, UG & PG ADMISSIONS 2026-27 AY
                        </h4>
                        <h2 style={{
                            textAlign: 'left',
                            fontSize: '2.5rem',
                            fontWeight: '800',
                            color: '#1e293b',
                            marginBottom: '1rem',
                            lineHeight: '1.2'
                        }}>
                            Online Application Process
                        </h2>

                        <p style={{ color: '#475569', fontSize: '1rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                            Admission to Vignan's University is based on a valid score in either VSAT (B.Tech), V-JET (Management), or other national level entrance exams. Aside from engineering and management programs, the admission process for other streams is based on merit score followed by a Personal Interview (PI) round where applicable.
                        </p>

                        <div style={{ marginBottom: '2rem' }}>
                            <h5 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '1rem' }}>Everything You Need to Know</h5>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                {[
                                    "The online application form is for admission into different programs offered at Vignan's University across campuses.",
                                    "Application Fee is Rs. 1200/- and it is Non-Refundable.",
                                    "Please submit a working Email ID for all future correspondence.",
                                    "NRI/PIO/OCI candidates are also eligible to apply.",
                                    "You can edit your application form except for your Email ID and mobile number.",
                                    "Your choice of program preference is for statistical purposes only. The final decision will be made during counseling.",
                                    "Entrance Exam, counseling, and course commencement dates will be scheduled as per Government norms."
                                ].map((item, i) => (
                                    <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.95rem', color: '#475569', lineHeight: '1.4' }}>
                                        <span style={{ color: '#dc2626', fontWeight: 'bold' }}>{i + 1}.</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Apply Now Button under Matter */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 }}
                            style={{
                                display: 'flex',
                                justifyContent: 'flex-start',
                                marginTop: '2.5rem'
                            }}
                        >
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: '0 10px 25px -5px rgba(220, 38, 38, 0.4)' }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                    background: '#dc2626',
                                    color: 'white',
                                    padding: '1rem 3.5rem',
                                    fontSize: '1.2rem',
                                    fontWeight: '700',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                    boxShadow: '0 4px 14px 0 rgba(220, 38, 38, 0.39)'
                                }}
                                onClick={() => {
                                    document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                            >
                                Apply Now
                            </motion.button>
                        </motion.div>
                    </motion.div>

                    {/* Right Side: Timeline */}
                    <div ref={containerRef} style={{ position: 'relative', paddingLeft: '20px' }}>
                        {/* Static Background Line */}
                        <div style={{
                            position: 'absolute',
                            left: '39px',
                            top: '10px',
                            bottom: '10px',
                            width: '2px',
                            background: '#e2e8f0',
                            zIndex: 0
                        }}></div>

                        {/* Live Progress Line */}
                        <motion.div style={{
                            position: 'absolute',
                            left: '39px',
                            top: '10px',
                            bottom: '10px',
                            width: '2px',
                            background: 'linear-gradient(to bottom, #3b82f6, #f59e0b, #ef4444, #10b981, #6366f1)',
                            zIndex: 1,
                            scaleY,
                            transformOrigin: 'top'
                        }}></motion.div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                            {steps.map((step, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: 30 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1, duration: 0.5 }}
                                    whileHover="hover"
                                    style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', position: 'relative', zIndex: 2, cursor: 'pointer' }}
                                >
                                    {/* Icon Circle */}
                                    <motion.div
                                        variants={{
                                            hover: {
                                                scale: 1.2,
                                                rotate: 5,
                                                boxShadow: `0 0 20px ${step.color}66`,
                                                borderColor: step.color
                                            }
                                        }}
                                        style={{
                                            flex: '0 0 40px',
                                            height: '40px',
                                            background: 'white',
                                            border: `2px solid ${step.color}44`,
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: step.color,
                                            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                                            transition: 'border-color 0.3s ease'
                                        }}
                                    >
                                        <motion.div
                                            variants={{
                                                hover: { rotate: -5 }
                                            }}
                                            animate={index === 0 ? {
                                                scale: [1, 1.1, 1],
                                                transition: { repeat: Infinity, duration: 2 }
                                            } : {}}
                                        >
                                            {step.icon}
                                        </motion.div>
                                    </motion.div>

                                    {/* Content */}
                                    <motion.div
                                        variants={{
                                            hover: { x: 5 }
                                        }}
                                    >
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem', transition: 'color 0.3s ease' }}>
                                            {step.title}
                                        </h3>
                                        <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.5' }}>
                                            {step.description}
                                        </p>
                                    </motion.div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Process;
