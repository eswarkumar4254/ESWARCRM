import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Maximize2, Settings, Volume2 } from 'lucide-react';

const SuccessStories = () => {
    const [currentIndex, setCurrentIndex] = useState(1);

    const videos = [
        {
            id: 0,
            student: "Student Testimonial",
            info: "Vignan University Experience",
            thumbnail: "https://img.youtube.com/vi/jjIm-zPPXOM/maxresdefault.jpg",
            duration: "02:26",
            url: "https://youtu.be/jjIm-zPPXOM?si=UOpsD8oTLmZ9bKHv"
        },
        {
            id: 1,
            student: "Student Testimonial",
            info: "Life at Vignan",
            thumbnail: "https://img.youtube.com/vi/iETVDPwbGnk/maxresdefault.jpg",
            duration: "01:05",
            url: "https://youtu.be/iETVDPwbGnk?si=fKQhNMrmI4rsibh0"
        },
        {
            id: 2,
            student: "Student Testimonial",
            info: "Campus Culture",
            thumbnail: "https://img.youtube.com/vi/NEM0cyokPL8/maxresdefault.jpg",
            duration: "00:43",
            url: "https://youtu.be/NEM0cyokPL8?si=HXFk5bwhrVyV5bOD"
        },
        {
            id: 3,
            student: "Student Testimonial",
            info: "Academic Excellence",
            thumbnail: "https://img.youtube.com/vi/Xj99jOZotzA/maxresdefault.jpg",
            duration: "00:30",
            url: "https://youtu.be/Xj99jOZotzA?si=5bBcDKW030vp7mvI"
        },
        {
            id: 4,
            student: "Student Testimonial",
            info: "Placement Success",
            thumbnail: "https://img.youtube.com/vi/Dzsf-XUduI8/maxresdefault.jpg",
            duration: "01:21",
            url: "https://youtu.be/Dzsf-XUduI8?si=01eUCaSoXxBaQIed"
        },
        {
            id: 5,
            student: "Student Testimonial",
            info: "Alumni Talk",
            thumbnail: "https://img.youtube.com/vi/26b8uVRrMwo/maxresdefault.jpg",
            duration: "01:50",
            url: "https://youtu.be/26b8uVRrMwo?si=VnwCmB6ImB4Ysdkm"
        }
    ];

    const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % videos.length);
    const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length);

    // Auto-play functionality
    React.useEffect(() => {
        const timer = setInterval(() => {
            nextSlide();
        }, 5000); // Change every 5 seconds
        return () => clearInterval(timer);
    }, []);
    const getCardStyle = (index) => {
        const diff = (index - currentIndex + videos.length) % videos.length;

        if (diff === 0) return {
            zIndex: 10,
            scale: 1,
            x: 0,
            rotateY: 0,
            opacity: 1,
            filter: 'blur(0px)',
            pointerEvents: 'auto'
        };

        if (diff === videos.length - 1) return {
            zIndex: 5,
            scale: 0.85,
            x: '-60%',
            rotateY: 45,
            opacity: 0.4,
            filter: 'blur(1px)',
            pointerEvents: 'none'
        };

        return {
            zIndex: 5,
            scale: 0.85,
            x: '60%',
            rotateY: -45,
            opacity: 0.4,
            filter: 'blur(1px)',
            pointerEvents: 'none'
        };
    };

    return (
        <section id="success-stories" style={{
            padding: '100px 0',
            background: '#ffffff',
            position: 'relative',
            overflow: 'hidden',
            textAlign: 'center',
            fontFamily: 'Inter, sans-serif'
        }}>
            {/* Organic Flowing Lines Background - Matching Reference */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
                <defs>
                    <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0" />
                        <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {[...Array(15)].map((_, i) => (
                    <motion.path
                        key={i}
                        d={`M -100 ${100 + i * 40} Q ${400 + i * 50} ${50 + i * 20} ${1400} ${300 + i * 30}`}
                        fill="none"
                        stroke="url(#line-grad)"
                        strokeWidth="1"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 2, delay: i * 0.1 }}
                    />
                ))}
            </svg>

            <div className="container" style={{ maxWidth: '1400px', position: 'relative', zIndex: 1 }}>

                {/* Header Section */}
                <div style={{ marginBottom: '50px' }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: '900', color: '#1e293b', lineHeight: '1.2' }}>
                        Watch Our Students Share – How <span style={{ color: '#800000' }}>Vignan</span> <br />
                        <span style={{ color: '#800000' }}>University</span> Shaped Their Lives!
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '1.2rem', marginTop: '15px', fontWeight: '500' }}>
                        Thoughts, takeaways, and testimonials from those who've lived it.
                    </p>
                </div>

                {/* 3D Video Carousel */}
                <div className="success-carousel" style={{
                    position: 'relative',
                    height: '380px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    perspective: '1500px',
                    margin: '20px 0'
                }}>
                    {videos.map((video, index) => {
                        const style = getCardStyle(index);
                        const isActive = currentIndex === index;

                        return (
                            <motion.div
                                className="success-card"
                                key={video.id}
                                animate={style}
                                transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                                style={{
                                    position: 'absolute',
                                    width: '600px',
                                    height: '340px',
                                    borderRadius: '20px',
                                    overflow: 'hidden',
                                    boxShadow: isActive ? '0 25px 50px -12px rgba(0, 0, 0, 0.25)' : '0 10px 20px rgba(0,0,0,0.1)',
                                    background: '#000',
                                    transformStyle: 'preserve-3d'
                                }}
                            >
                                <img
                                    src={video.thumbnail}
                                    alt={video.student}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }}
                                />

                                {/* Video Player UI Overlay */}
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 40%, transparent 60%, rgba(0,0,0,0.4) 100%)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }}>
                                    {/* Play Button - Center */}
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            background: '#ff0000',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            boxShadow: '0 0 30px rgba(255,0,0,0.5)',
                                            zIndex: 20
                                        }}
                                        onClick={() => isActive && window.open(video.url, '_blank')}
                                    >
                                        <Play fill="white" color="white" size={28} style={{ marginLeft: '4px' }} />
                                    </motion.div>

                                    {/* Top Bar Branding */}
                                    <div style={{ position: 'absolute', top: '30px', right: '40px', textAlign: 'right', color: 'white' }}>
                                        <div style={{ fontWeight: '900', fontSize: '1.2rem' }}>Vignan University</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>NAAC A+ GRADE</div>
                                    </div>

                                    {/* Bottom Control Bar - Youtube Style */}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        padding: '20px 30px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '15px'
                                    }}>
                                        {/* Progress Bar */}
                                        <div style={{ position: 'relative', width: '100%', height: '4px', background: 'rgba(255,255,255,0.3)', borderRadius: '2px' }}>
                                            <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '45%', background: '#ff0000', borderRadius: '2px' }} />
                                            <div style={{ position: 'absolute', left: '44%', top: '-4px', width: '12px', height: '12px', background: '#ff0000', borderRadius: '50%' }} />
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                                <Play size={20} fill="white" />
                                                <Volume2 size={20} />
                                                <span style={{ fontSize: '0.9rem' }}>{video.duration} / 03:45</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                                <Settings size={20} />
                                                <Maximize2 size={20} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Navigation Arrows - Dark Red Circles */}
                <div className="success-arrows" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '25px',
                    marginTop: '30px'
                }}>
                    <motion.button
                        whileHover={{ scale: 1.1, background: '#a00000' }}
                        whileTap={{ scale: 0.9 }}
                        onClick={prevSlide}
                        style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            background: '#800000',
                            border: 'none',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(128,0,0,0.3)'
                        }}
                    >
                        <ChevronLeft size={28} />
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.1, background: '#a00000' }}
                        whileTap={{ scale: 0.9 }}
                        onClick={nextSlide}
                        style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            background: '#800000',
                            border: 'none',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(128,0,0,0.3)'
                        }}
                    >
                        <ChevronRight size={28} />
                    </motion.button>
                </div>

            </div>
        </section>
    );
};

export default SuccessStories;
