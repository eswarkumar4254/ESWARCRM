import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, Building2, Trees, ArrowRight } from 'lucide-react';

const CampusSection = ({ data, isSticky = false }) => {
    return (
        <div className="campus-section" style={{
            position: isSticky ? 'sticky' : 'relative',
            zIndex: isSticky ? 1 : 2,
        }}>
            {/* Background Image with Blue Overlay */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(10, 46, 92, 0.6)', // Blue overlay
                    zIndex: 1
                }}></div>
                <img
                    src={data.image}
                    alt={data.name}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: data.name === "Hyderabad" ? 'contain' : 'cover', // Use contain for Hyderabad to show full image
                        background: data.name === "Hyderabad" ? '#0a2e5c' : 'transparent' // Dark blue background to match theme
                    }}
                />
            </div>

            {/* Content Content */}
            <div className="container campus-content-wrapper">
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="campus-text-content"
                >
                    <div className="campus-tag">
                        {data.tag}
                    </div>

                    <h2 className="campus-title" style={{
                        lineHeight: '1',
                        marginBottom: '20px',
                        textTransform: 'uppercase',
                        color: '#fff',
                        fontWeight: '900'
                    }}>
                        {data.title}
                    </h2>

                    <div className="campus-location">
                        <MapPin color="#FFD700" size={24} /> {data.location}
                    </div>

                    <p className="campus-desc">
                        {data.desc}
                    </p>

                    <div className="campus-features">
                        {data.features.map((feat, i) => (
                            <React.Fragment key={i}>
                                <span className="campus-feature-span">
                                    {feat}
                                </span>
                                {i < data.features.length - 1 && (
                                    <div style={{ width: '6px', height: '6px', background: '#fff', borderRadius: '50%' }} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    <button className="campus-btn">
                        EXPLORE CAMPUS <ArrowRight size={20} />
                    </button>
                </motion.div>
            </div>
        </div>
    );
};

const ExploreCampuses = () => {
    const mainCampus = {
        name: "Guntur",
        title: "Vadlamudi Main Campus",
        tag: "University HQ",
        location: "Guntur, Andhra Pradesh",
        desc: "Our sprawling 42-acre main campus is the heartbeat of Vignan. Featuring world-class R&D labs, residential complexes, and a vibrant student community, it represents the pinnacle of academic infrastructure.",
        features: ["42 Acres Green Campus", "Technologically Advanced Labs", "10,000+ Students", "Residential Excellence"],
        image: "/images/vignan-guntur.jpg"
    };

    const hydCampus = {
        name: "Hyderabad",
        title: "Hyderabad Off-Campus",
        tag: "Tech Hub",
        location: "Deshmukhi, Telangana",
        desc: "Strategically located near the IT hubs of Hyderabad, this campus offers unparalleled industry exposure. A modern center for excellence designed to bridge the gap between academia and the corporate world.",
        features: ["Proximity to IT Parks", "Innovation Centers", "Industry-Driven Curriculum", "Corporate Connect"],
        image: "/images/vignan-hyd[1].jpg"
    };

    return (
        <section id="explore-campuses" style={{ position: 'relative' }}>
            {/* Main Campus - Sticky */}
            <CampusSection data={mainCampus} isSticky={true} />

            {/* Hyderabad Campus - Scrolls Over */}
            <CampusSection data={hydCampus} isSticky={false} />
        </section>
    );
};

export default ExploreCampuses;
