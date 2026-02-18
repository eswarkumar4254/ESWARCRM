import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Hero = () => {
    const [activeTab, setActiveTab] = useState('register');
    const [selectedCampus, setSelectedCampus] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');
    const [selectedDegree, setSelectedDegree] = useState('');
    const [selectedSpecialization, setSelectedSpecialization] = useState('');

    // Login State
    const [loginPhone, setLoginPhone] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Registration State
    const [regPhone, setRegPhone] = useState('');
    const [regOtp, setRegOtp] = useState('');
    const [regOtpSent, setRegOtpSent] = useState(false);
    const [regVerified, setRegVerified] = useState(false);
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');

    const API_URL = "http://localhost:8000";

    const handleSendOtp = async (phone, setSent) => {
        const phoneClean = phone.replace(/\D/g, "").slice(-10);
        if (phoneClean.length !== 10) {
            alert("Please enter a valid 10-digit mobile number");
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/otp/send`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "phone", phone: phoneClean }),
            });
            const data = await res.json();
            if (res.ok) {
                setSent(true);
                alert("OTP sent successfully!");
            } else {
                alert(data.detail || "Failed to send OTP");
            }
        } catch (error) {
            alert("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (phone, code, onSuccess) => {
        const phoneClean = phone.replace(/\D/g, "").slice(-10);
        if (code.length < 4) {
            alert("Please enter a valid OTP");
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/otp/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "phone", phone: phoneClean, code }),
            });
            const data = await res.json();
            if (res.ok) {
                onSuccess(phoneClean);
            } else {
                alert(data.detail || "Invalid OTP");
            }
        } catch (error) {
            alert("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const programData = {
        "Undergraduate": {
            "B.Tech": [
                "Computer Science and Engineering (CSE)",
                "CSE – Artificial Intelligence & Machine Learning",
                "CSE – Cyber Security",
                "CSE – Data Science",
                "CSE – Internet of Things (IoT)",
                "Electronics and Communication Engineering (ECE)",
                "Electrical and Electronics Engineering (EEE)",
                "Information Technology (IT)",
                "Mechanical Engineering",
                "Robotics and Automation",
                "Civil Engineering",
                "Chemical Engineering",
                "Textile Engineering",
                "Technical Textiles",
                "Biomedical Engineering",
                "Bioinformatics",
                "Biotechnology",
                "Food Technology",
                "Agricultural Engineering"
            ],
            "B.Sc (Hons)": ["Agriculture"],
            "B.Sc": [
                "Data Science",
                "Mathematics, Statistics and Computer Science",
                "Psychology"
            ],
            "Law": ["BBA LL.B", "BA LL.B"],
            "Management": ["BBA"],
            "Pharmacy": ["B.Pharmacy"],
            "Computer Applications": ["BCA"]
        },
        "Postgraduate": {
            "MBA / Management": ["MBA"],
            "M.Sc": [
                "Data Science",
                "Chemistry",
                "Organic Chemistry",
                "Psychology",
                "Agronomy",
                "Vegetable Science",
                "Soil Science",
                "Entomology",
                "Agricultural Economics",
                "Floriculture and Landscaping"
            ],
            "M.Tech": [
                "CSE",
                "Artificial Intelligence and Data Science",
                "Internet of Things (IoT)",
                "ECE – Embedded Systems",
                "ECE – VLSI Design",
                "ECE – Internet of Things",
                "EEE – Power Electronics and Drives",
                "Mechanical Engineering – Machine Design",
                "Robotics and Automation",
                "Civil Engineering – Structural Engineering",
                "Food Processing Technology",
                "Biotechnology",
                "Agricultural Engineering – Farm Machinery"
            ],
            "Pharmacy": ["Pharm.D", "M.Pharmacy"],
            "Computer Applications": ["MCA"],
            "MA": ["English"]
        },
        "Doctoral": {
            "Ph.D": [
                "Computer Science and Engineering",
                "Artificial Intelligence & Machine Learning",
                "Data Science",
                "Cyber Security",
                "Computer Applications",
                "Mathematics and Statistics",
                "Pharmaceutical Sciences",
                "Psychology",
                "Law",
                "Agricultural Sciences",
                "Biotechnology",
                "Chemistry",
                "Chemical Engineering",
                "Civil Engineering",
                "Mechanical Engineering",
                "English",
                "Electronics and Communication Engineering",
                "Electrical and Electronics Engineering",
                "Philosophy",
                "Food Technology",
                "Management",
                "Physics",
                "Textile Engineering"
            ]
        }
    };

    const handleRegister = async () => {
        if (!regName || !regEmail || !regPhone || !selectedCampus || !selectedLevel || !selectedDegree || !selectedSpecialization) {
            alert("Please fill all fields");
            return;
        }

        // Basic Email validation
        if (!/\S+@\S+\.\S+/.test(regEmail)) {
            alert("Please enter a valid email address");
            return;
        }

        if (!regVerified) {
            alert("Please verify your mobile number first");
            return;
        }

        const phoneClean = regPhone.replace(/\D/g, "").slice(-10);
        if (phoneClean.length !== 10) {
            alert("Invalid phone number");
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                studentName: regName,
                email: regEmail,
                pNumber: parseInt(phoneClean, 10),
                campus: selectedCampus,
                program: selectedDegree,
                specialization: selectedSpecialization,
                applicationStatus: "new",
                callStatus: "pending"
            };

            const res = await fetch(`${API_URL}/api/landing/lead`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Registration successful! Redirecting to login...");
                window.location.href = `http://localhost:5175/login?phone=${phoneClean}`;
            } else {
                alert(data.detail || "Registration failed. Please try again.");
            }
        } catch (error) {
            console.error("Registration error:", error);
            alert("Network error. Please check your connection and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="hero" id="home" style={{ minHeight: '100vh', display: 'flex', alignItems: 'flex-start', paddingTop: '40px', paddingBottom: '40px', position: 'relative', overflow: 'hidden' }}>
            <img
                src="/images/campus_overview.jpg"
                alt="Vignan University Campus Overview"
                className="hero-bg"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: -2
                }}
            />
            <div className="hero-overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to right, rgba(255,255,255,0.2), rgba(255,255,255,0.2))', zIndex: -1 }}></div>

            <div className="container" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem', width: '100%', maxWidth: '1400px', padding: '0 20px' }}>

                {/* Left Content - Vignan Text */}
                <div className="hero-content" style={{ flex: '1', minWidth: '400px', marginTop: '160px' }}>
                    <motion.h1
                        initial="hidden"
                        animate="visible"
                        style={{
                            fontSize: '3.8rem',
                            fontWeight: '800',
                            lineHeight: '1.2',
                            marginBottom: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start'
                        }}
                    >
                        {/* Line 1: Character-by-character typing effect */}
                        {/* Line 1: Empower as */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', color: '#080909ff' }}>
                            <div style={{ display: 'flex' }}>
                                {"Empower".split("").map((char, index) => (
                                    <motion.span
                                        key={index}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 + index * 0.05, duration: 0.01 }}
                                    >
                                        {char}
                                    </motion.span>
                                ))}
                            </div>
                            <div style={{ display: 'flex' }}>
                                {"as".split("").map((char, index) => (
                                    <motion.span
                                        key={index}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.6 + index * 0.05, duration: 0.01 }}
                                    >
                                        {char}
                                    </motion.span>
                                ))}
                            </div>
                        </div>

                        {/* Line 2: leader at */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', color: '#080909ff' }}>
                            <div style={{ display: 'flex' }}>
                                {"leader".split("").map((char, index) => (
                                    <motion.span
                                        key={index}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.8 + index * 0.05, duration: 0.01 }}
                                    >
                                        {char}
                                    </motion.span>
                                ))}
                            </div>
                            <div style={{ display: 'flex' }}>
                                {"at".split("").map((char, index) => (
                                    <motion.span
                                        key={index}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 1.2 + index * 0.05, duration: 0.01 }}
                                    >
                                        {char}
                                    </motion.span>
                                ))}
                            </div>
                        </div>

                        {/* Line 2: Gentle upward fade */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.8,
                                ease: "easeOut",
                                delay: 1.4
                            }}
                            style={{ marginTop: '0.2rem' }}
                        >
                            <span style={{ color: '#00008B' }}>Vignan's University</span>
                        </motion.div>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        style={{ color: '#ef0202ff', fontSize: '1.4rem', maxWidth: '650px', lineHeight: '1.7' }}
                    >
                    </motion.p>
                </div>

                {/* Right Content - Form Box */}
                <motion.div
                    className="hero-form"
                    style={{
                        flex: '0 0 400px', // Decreased width
                        background: 'rgba(0, 0, 0, 0.2)', // Dark glass background
                        backdropFilter: 'blur(10px)',
                        borderRadius: '20px',
                        overflow: 'hidden',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 1.0)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        marginTop: '100px',
                        marginRight: '0',
                        color: 'white'
                    }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    {/* Header */}
                    <div style={{ padding: '20px 0 10px', textAlign: 'center' }}>

                        <h2 style={{ color: 'white', fontSize: '1.6rem', fontWeight: '800', letterSpacing: '1px', marginTop: '5px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>APPLICATION FORM</h2>
                    </div>

                    {/* Tabs - Pill Style */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '20px', padding: '0 20px' }}>
                        <button
                            type="button"
                            onClick={() => setActiveTab('register')}
                            style={{
                                flex: 1,
                                padding: '8px 20px',
                                background: activeTab === 'register' ? '#0d47a1' : 'transparent', // Solid Blue or Transparent
                                color: 'white',
                                border: '1px solid ' + (activeTab === 'register' ? '#0d47a1' : 'rgba(255,255,255,0.5)'),
                                borderRadius: '50px',
                                fontSize: '1rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        >
                            Signup
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('login')}
                            style={{
                                flex: 1,
                                padding: '8px 20px',
                                background: activeTab === 'login' ? '#0d47a1' : 'transparent',
                                color: 'white',
                                border: '1px solid ' + (activeTab === 'login' ? '#0d47a1' : 'rgba(255,255,255,0.5)'),
                                borderRadius: '50px',
                                fontSize: '1rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        >
                            Login
                        </button>
                    </div>

                    {/* Form Fields */}
                    <div style={{ padding: '0 25px 25px' }}>
                        {activeTab === 'register' ? (
                            <form style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <input
                                    type="text"
                                    placeholder="Applicant's Full Name - As Per SSC Records"
                                    style={compactInputStyle}
                                    value={regName}
                                    onChange={(e) => setRegName(e.target.value)}
                                />

                                {/* Compact Row for Email & Phone if needed, or structured differently. Keeping simplistic valid list for now */}
                                <input
                                    type="email"
                                    placeholder="Enter Your e-mail address"
                                    style={compactInputStyle}
                                    value={regEmail}
                                    onChange={(e) => setRegEmail(e.target.value)}
                                />

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: '50px',
                                                background: 'white',
                                                borderRadius: '6px',
                                                color: '#333',
                                                fontSize: '0.9rem',
                                                fontWeight: '600'
                                            }}>
                                                +91
                                            </div>
                                            <input
                                                type="tel"
                                                placeholder="Enter Mobile No."
                                                value={regPhone}
                                                onChange={(e) => setRegPhone(e.target.value)}
                                                style={{ ...compactInputStyle, flex: 1 }}
                                                disabled={regVerified}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            disabled={isLoading || regVerified}
                                            onClick={() => handleSendOtp(regPhone, setRegOtpSent)}
                                            style={{
                                                background: regVerified ? '#4caf50' : '#ffffffff',
                                                color: regVerified ? 'white' : '#1e293b',
                                                border: 'none',
                                                padding: '0 12px',
                                                borderRadius: '6px',
                                                fontWeight: '700',
                                                fontSize: '0.75rem',
                                                cursor: (isLoading || regVerified) ? 'not-allowed' : 'pointer',
                                                textTransform: 'uppercase',
                                                whiteSpace: 'nowrap'
                                            }}
                                            onMouseOver={(e) => { if (!regVerified) e.target.style.background = '#ede1e1ff' }}
                                            onMouseOut={(e) => { if (!regVerified) e.target.style.background = '#ffffffff' }}
                                        >
                                            {regVerified ? 'Verified ✓' : (isLoading ? '...' : (regOtpSent ? 'Resend' : 'Verify'))}
                                        </button>
                                    </div>
                                    {regOtpSent && !regVerified && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ display: 'flex', gap: '8px' }}>
                                            <input
                                                type="text"
                                                placeholder="Enter OTP"
                                                value={regOtp}
                                                onChange={(e) => setRegOtp(e.target.value)}
                                                maxLength={6}
                                                style={{ ...compactInputStyle, flex: 1, textAlign: 'center', letterSpacing: '2px', fontWeight: '700' }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleVerifyOtp(regPhone, regOtp, () => {
                                                    setRegVerified(true);
                                                    alert("Phone verified successfully!");
                                                })}
                                                style={{
                                                    background: '#fbbf24',
                                                    color: '#000',
                                                    border: 'none',
                                                    padding: '0 12px',
                                                    borderRadius: '6px',
                                                    fontWeight: '700',
                                                    fontSize: '0.75rem',
                                                    cursor: 'pointer',
                                                    textTransform: 'uppercase'
                                                }}
                                            >
                                                Confirm
                                            </button>
                                        </motion.div>
                                    )}
                                </div>

                                {/* Educational Dropdowns - Compact */}
                                <select
                                    value={selectedCampus}
                                    onChange={(e) => setSelectedCampus(e.target.value)}
                                    style={compactInputStyle}
                                >
                                    <option value="">Select Campus</option>
                                    <option value="vadlamudi">Main Campus - Guntur</option>
                                    <option value="hyderabad">Off Campus - Hyderabad</option>
                                </select>

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <select
                                        value={selectedLevel}
                                        onChange={(e) => {
                                            setSelectedLevel(e.target.value);
                                            setSelectedDegree('');
                                            setSelectedSpecialization('');
                                        }}
                                        style={{ ...compactInputStyle, flex: 1 }}
                                    >
                                        <option value="">Select Program</option>
                                        <option value="Undergraduate">Undergraduate</option>
                                        <option value="Postgraduate">Postgraduate</option>
                                        <option value="Doctoral">Doctoral</option>
                                    </select>

                                    <select
                                        value={selectedDegree}
                                        onChange={(e) => {
                                            setSelectedDegree(e.target.value);
                                            setSelectedSpecialization('');
                                        }}
                                        style={{ ...compactInputStyle, flex: 1 }}
                                        disabled={!selectedLevel}
                                    >
                                        <option value="">Select Course</option>
                                        {selectedLevel && programData[selectedLevel] && Object.keys(programData[selectedLevel]).map((degree) => (
                                            <option key={degree} value={degree}>{degree}</option>
                                        ))}
                                    </select>
                                </div>

                                <select
                                    value={selectedSpecialization}
                                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                                    style={compactInputStyle}
                                    disabled={!selectedDegree}
                                >
                                    <option value="">Choose Specialization</option>
                                    {selectedLevel && selectedDegree && programData[selectedLevel][selectedDegree] && programData[selectedLevel][selectedDegree].map((spec) => (
                                        <option key={spec} value={spec}>{spec}</option>
                                    ))}
                                </select>

                                {/* Checkbox Agreement */}
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginTop: '5px' }}>
                                    <input type="checkbox" id="authCbx" style={{ marginTop: '4px' }} />
                                    <label htmlFor="authCbx" style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.9)', lineHeight: '1.3' }}>
                                        I authorize Vignan's University to use my mobile no./e-mail id/ connected social media platform overriding DND status.
                                    </label>
                                </div>

                                <button
                                    type="button"
                                    className="btn"
                                    disabled={isLoading}
                                    onClick={handleRegister}
                                    style={{
                                        background: '#0d47a1',
                                        color: 'white',
                                        width: '100%',
                                        padding: '10px',
                                        fontSize: '1rem',
                                        fontWeight: '700',
                                        borderRadius: '8px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        marginTop: '5px',
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    Register
                                </button>

                                <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginTop: '5px' }}>
                                    Already have an account?{' '}
                                    <span
                                        onClick={() => setActiveTab('login')}
                                        style={{ color: '#fbbf24', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                                    >
                                        Login
                                    </span>
                                </div>
                            </form>
                        ) : (
                            <form style={{ display: 'flex', flexDirection: 'column', gap: '15px', padding: '10px 0' }}>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '50px',
                                        background: 'white',
                                        borderRadius: '6px',
                                        color: '#333',
                                        fontSize: '0.9rem',
                                        fontWeight: '600'
                                    }}>
                                        +91
                                    </div>
                                    <input
                                        type="tel"
                                        placeholder="Mobile Number"
                                        value={loginPhone}
                                        onChange={(e) => setLoginPhone(e.target.value)}
                                        style={{ ...compactInputStyle, flex: 1 }}
                                    />
                                </div>

                                {otpSent && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                        <input
                                            type="text"
                                            placeholder="Enter 6-digit OTP"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value)}
                                            maxLength={6}
                                            style={{ ...compactInputStyle, textAlign: 'center', letterSpacing: '4px', fontWeight: '700' }}
                                        />
                                        <div style={{ textAlign: 'right', marginTop: '5px' }}>
                                            <button type="button" style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}>Resend OTP</button>
                                        </div>
                                    </motion.div>
                                )}

                                <button
                                    type="button"
                                    className="btn"
                                    disabled={isLoading}
                                    onClick={() => {
                                        if (otpSent) {
                                            handleVerifyOtp(loginPhone, otp, (phoneClean) => {
                                                window.location.href = `http://localhost:5175/login?phone=${phoneClean}&verified=true`;
                                            });
                                        } else {
                                            handleSendOtp(loginPhone, setOtpSent);
                                        }
                                    }}
                                    style={{
                                        background: isLoading ? '#6b7280' : '#0d47a1',
                                        color: 'white',
                                        width: '100%',
                                        padding: '10px',
                                        fontSize: '1rem',
                                        fontWeight: '700',
                                        borderRadius: '8px',
                                        border: 'none',
                                        cursor: isLoading ? 'not-allowed' : 'pointer',
                                        marginTop: '5px',
                                        textTransform: 'uppercase'
                                    }}
                                >
                                    {isLoading ? 'Processing...' : (otpSent ? 'VERIFY & LOGIN' : 'Login')}
                                </button>
                            </form>
                        )}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

const compactInputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: 'none',
    fontSize: '0.9rem',
    outline: 'none',
    color: '#333',
    backgroundColor: 'white',
};

export default Hero;
