"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { useScrollSection } from "@/components/ScrollDriver";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";

// Resume-based content
const INTRO = {
    greeting: "Hi, I'm Malav",
    title: "Software Engineer | IoT & Backend Systems",
    stack: "Spring Boot, React.js, AWS",
    tagline: "Building secure backends & connected systems.",
    contact: {
        phone: "+91-7016802556",
        email: "malavshah1082@gmail.com",
        linkedin: "https://linkedin.com/in/malav-shah-3b1940218/",
        github: "https://github.com/Malav1082",
    },
};

const CHECKPOINT_LEFT_RIGHT: Record<
    number,
    {
        leftTitle: string;
        leftItems: string[];
        rightTitle: string;
        rightSubtitle: string;
        rightItems: { label: string; value?: string }[];
    }
> = {
    2: {
        leftTitle: "Frontend & UI",
        leftItems: [
            "React.js & Next.js",
            "Tailwind CSS",
            "Three.js / R3F",
            "Framer Motion",
            "Responsive Design",
        ],
        rightTitle: "BACKEND ARCHITECTURE",
        rightSubtitle: "SECURE, SCALABLE SYSTEMS POWERING DEVICE ECOSYSTEMS",
        rightItems: [
            { label: "Spring Boot REST Services", value: "High-Performance APIs" },
            { label: "Certificate-Based Auth", value: "RCAC / ICAC Security" },
            { label: "Keycloak Integration", value: "Identity & Access Mgmt" },
            { label: "Dockerized AWS Deployments", value: "Containerized Infrastructure" },
        ],
    },
    3: {
        leftTitle: "IoT & Protocols",
        leftItems: ["Matter Protocol", "MQTT & WebSockets", "Device Provisioning", "Embedded C++", "ESP32 Firmware"],
        rightTitle: "DEV TOOLKIT",
        // ... (keep rest)
        rightSubtitle: "WORKFLOW & PRODUCTIVITY OPERATIONS",
        rightItems: [
            { label: "Git & Version Control", value: "GitHub / Bitbucket" },
            { label: "API Testing", value: "Postman & Swagger" },
            { label: "Agile Management", value: "Jira & Confluence" },
            { label: "Development Environment", value: "VS Code / IntelliJ" },
        ],
    },
    4: {
        leftTitle: "Cloud & DevOps",
        leftItems: ["AWS (EC2, Lambda, S3)", "Docker", "Dockerized deployments", "Agile teams"],
        rightTitle: "KEY DEPLOYMENTS",
        rightSubtitle: "PRODUCTION-READY APPLICATIONS",
        rightItems: [
            { label: "Smart Home System", value: "Matter IoT / Provisioning" },
            { label: "Mangoe Website", value: "Next.js Video Wall" },
            { label: "Mage-ID Video KYC", value: "Secure REST Integration" },
            { label: "Record Management", value: "Spring Boot CRUD System" },
        ],
    },
    5: {
        leftTitle: "Education",
        leftItems: [
            "B.Tech Information Technology — Dharmsinh Desai University (GPA 7.67)",
            "HSC — J.H. Ambani School, CBSE (85.2%)",
            "SSC — J.H. Ambani School, CBSE (88.2%)",
        ],
        rightTitle: "CERTIFICATIONS",
        rightSubtitle: "PROFESSIONAL QUALIFICATIONS",
        rightItems: [
            { label: "IBM Data Science", value: "Professional Certificate" },
            { label: "Machine Learning", value: "DeepLearning.AI Specialization" },
            { label: "Problem Solving", value: "Algorithmic Efficiency" },
            { label: "System Design", value: "Scalable Architecture" },
        ],
    },
};

function SkillsPanel({ title, items, side }: { title: string; items: string[]; side: "left" | "right" }) {
    return (
        <div className={`flex flex-col h-full ${side === "left" ? "text-left" : "text-right"}`}>
            <h3 className="text-orange-400 font-bold text-sm md:text-base tracking-wider mb-3">{title}</h3>
            <ul className="list-none space-y-2 flex-1">
                {items.map((item, i) => (
                    <li key={i} className="text-white/95 text-xs md:text-sm leading-relaxed">
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function PremiumRightPanel({
    title,
    subtitle,
    items,
}: {
    title: string;
    subtitle: string;
    items: { label: string; value?: string }[];
}) {
    return (
        <div className="flex flex-col h-full w-full relative overflow-hidden">
            {/* Top Glowing Border */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.8)]" />

            {/* Header Section */}
            <div className="mb-6 pt-2">
                <h3 className="text-3xl md:text-4xl font-extrabold text-white tracking-wide uppercase drop-shadow-md">
                    {title}
                </h3>
                <div className="h-0.5 w-12 bg-orange-500/50 mt-2 mb-2" />
                <p className="text-xs md:text-sm text-orange-300 font-mono uppercase tracking-[0.2em] opacity-90">
                    {subtitle}
                </p>
            </div>

            {/* Structured/Clean List */}
            <div className="flex-1 flex flex-col justify-center space-y-4">
                {items.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.15, duration: 0.8, ease: "easeOut" }} // Slower, more staggered
                        className="group relative pl-4 border-l-2 border-white/10 hover:border-orange-500/80 transition-colors duration-300"
                    >
                        <h4 className="text-white font-bold text-base md:text-lg tracking-wide group-hover:text-orange-100 transition-colors">
                            {item.label}
                        </h4>
                        {item.value && (
                            <p className="text-white/60 text-xs md:text-sm font-medium tracking-wider">
                                {item.value}
                            </p>
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Decorative background element/blur */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>
    );
}

const POP_THRESHOLD = 0.18;

export default function Overlay() {
    // const [rideStarted, setRideStarted] = useState(false); // REMOVED local state
    const isRideStarted = useStore((s) => s.isRideStarted);
    const setRideStarted = useStore((s) => s.setRideStarted);
    const resetRide = useStore((s) => s.resetRide);
    const scrollProgress = useStore((s) => s.scrollProgress);
    const { section, progressInSection } = useScrollSection();
    const showIntro = section === 0 && !isRideStarted;
    const showSitHint = section === 1;
    const inCheckpointSection = section >= 2 && section <= 5;
    const showCheckpointPop = inCheckpointSection && progressInSection >= POP_THRESHOLD;
    const showContact = section === 6;
    const lenis = useLenis();

    const isEnding = useStore((s) => s.isEnding);
    const setIsEnding = useStore((s) => s.setIsEnding);
    const [endSequenceState, setEndSequenceState] = useState<"message1" | "final_fade" | null>(null);

    useEffect(() => {
        // Loop logic: If we hit the end, trigger sequence.
        if (scrollProgress > 0.99 && !isEnding) {

            const sequence = async () => {
                setIsEnding(true);
                useStore.setState({ speed: 0 }); // Immediate stop

                // 1. Slow down phase (1.5s) delay
                await new Promise(r => setTimeout(r, 1500));

                // 2. Message 1: Building Intelligent Systems
                setEndSequenceState("message1");
                await new Promise(r => setTimeout(r, 2500));

                // 3. Final Fade + Thanks
                setEndSequenceState("final_fade");
                await new Promise(r => setTimeout(r, 4000)); // Hold 4s to read "Thanks"

                // 4. Loop / Reset
                resetRide();
                setEndSequenceState(null);
                window.scrollTo(0, 0);
                if (lenis) lenis.scrollTo(0, { immediate: true });
            };

            sequence();
        }
    }, [scrollProgress, isEnding, setIsEnding, resetRide, lenis]);

    useEffect(() => {
        // Scroll Lock Logic:
        // When not started, lock scroll.
        if (!isRideStarted) {
            document.body.style.overflow = "hidden";
            window.scrollTo(0, 0);
            if (lenis) lenis.stop();
        } else {
            document.body.style.overflow = "auto";
            if (lenis) lenis.start();
        }

        return () => {
            document.body.style.overflow = "auto";
            if (lenis) lenis.start();
        };
    }, [isRideStarted, lenis]);

    useEffect(() => {
        window.scrollTo(0, 0);
        if (lenis) {
            lenis.scrollTo(0, { immediate: true });
            if (!isRideStarted) lenis.stop();
        }
    }, [lenis, isRideStarted]);

    const setIsIgniting = useStore((s) => s.setIsIgniting);

    const handleStartRide = async () => {
        // 1. Pre-ignition pause (Deliberate cinematic delay)
        await new Promise(r => setTimeout(r, 600));

        // 2. Ignition Starts (Sound, Lights, Camera Shake)
        setIsIgniting(true);
        // Play sound if not already playing context (handled by SoundController watching state or just global)

        // 3. Engine cranking / revving (Longer build-up)
        await new Promise(r => setTimeout(r, 1500));

        // 4. Launch / Scroll
        setRideStarted(true);
        setIsIgniting(false);

        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const targetY = Math.min(scrollHeight * 0.12, window.innerHeight * 1.2);

        if (lenis) {
            // Slower launch (4.8s duration) for heavy bike feel
            lenis.scrollTo(targetY, { lerp: 0.05, duration: 4.8 });
        } else {
            window.scrollTo({ top: targetY, behavior: "smooth" });
        }
    };

    const checkpointData = inCheckpointSection ? CHECKPOINT_LEFT_RIGHT[section as 2 | 3 | 4 | 5] : null;

    return (
        <div className="absolute inset-0 w-full h-full min-h-screen flex flex-col justify-between p-4 md:p-8 text-white overflow-hidden pointer-events-none">
            <header className="flex justify-between items-start w-full z-20 pointer-events-auto">
                <div>
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight text-white drop-shadow-md">
                        MALAV SHAH
                    </h1>
                    <p className="text-[10px] md:text-xs tracking-[0.3em] text-orange-300 mt-0.5">
                        PORTFOLIO
                    </p>
                </div>
                {/* Scroll indicator removed per request */}
            </header>

            {/* Center: Intro (only before START RIDE) or hint after */}
            <div className="absolute inset-0 flex items-center justify-center px-4">
                <AnimatePresence mode="wait">
                    {showIntro && (
                        <motion.div
                            key="intro"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="text-center max-w-4xl pointer-events-auto relative z-10"
                        >
                            {/* Cinematic Name Reveal */}
                            <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 tracking-tighter drop-shadow-2xl mb-4">
                                MALAV SHAH
                            </h1>

                            {/* Premium Subtitle */}
                            <div className="flex items-center justify-center gap-4 mb-8">
                                <div className="h-[1px] w-12 md:w-24 bg-orange-500/50" />
                                <p className="text-sm md:text-xl text-orange-400 font-mono tracking-[0.3em] uppercase">
                                    Software Engineer – Portfolio
                                </p>
                                <div className="h-[1px] w-12 md:w-24 bg-orange-500/50" />
                            </div>

                            {/* Tech Stack - Subtle */}
                            <p className="text-white/40 text-sm font-light tracking-wide mb-12">
                                HIGH-PERFORMANCE BACKENDS  |  SECURE IOT ARCHITECTURE  |  IMMERSIVE FRONTENDS
                            </p>

                            <button
                                type="button"
                                onClick={handleStartRide}
                                className="group relative px-12 py-5 bg-transparent overflow-hidden rounded-sm transition-all duration-300"
                            >
                                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-x-[-100%] group-hover:translate-x-[100%]" />

                                <span className="relative z-10 text-white font-bold tracking-[0.3em] text-lg group-hover:text-orange-400 transition-colors">
                                    START RIDE
                                </span>

                                {/* Animated Underline */}
                                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/20">
                                    <div className="w-full h-full bg-orange-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                                </div>
                            </button>
                        </motion.div>
                    )}
                    {isRideStarted && section === 0 && (
                        <motion.p
                            key="walk-hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-white/70 text-sm md:text-base pointer-events-none"
                        >
                            Scroll — watch him walk to the bike
                        </motion.p>
                    )}
                    {showSitHint && (
                        <motion.p
                            key="sit"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-white/80 text-sm md:text-base pointer-events-none"
                        >
                            Getting on the ride...
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            {/* Skills panels pop in when you reach a checkpoint (like collecting coins) */}
            <AnimatePresence mode="wait">
                {showCheckpointPop && checkpointData && (
                    <motion.div
                        key={`checkpoint-${section}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                        className="absolute inset-y-0 left-0 right-0 flex flex-col items-center justify-center px-4 md:px-10 pointer-events-none"
                    >
                        <motion.p
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: "spring", stiffness: 500, damping: 25 }}
                            className="text-orange-400 font-bold text-xs md:text-sm tracking-[0.3em] mb-4 uppercase"
                        >
                            Checkpoint Reached
                        </motion.p>
                        <div className="flex items-center justify-between w-full flex-1 max-h-[80%]">
                            {/* Left Panel - Standard */}
                            <motion.div
                                className="w-[35%] max-w-sm bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-6 min-h-[200px]"
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            >
                                <SkillsPanel title={checkpointData.leftTitle} items={checkpointData.leftItems} side="left" />
                            </motion.div>

                            {/* Right Panel - PREMIUM REDESIGN */}
                            <motion.div
                                className="w-[45%] max-w-md bg-black/80 backdrop-blur-xl border-l border-white/10 rounded-l-2xl p-8 min-h-[350px] shadow-2xl shadow-orange-900/10"
                                initial={{ opacity: 0, x: 100 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.1 }}
                            >
                                <PremiumRightPanel
                                    title={checkpointData.rightTitle}
                                    subtitle={checkpointData.rightSubtitle}
                                    items={checkpointData.rightItems}
                                />
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {endSequenceState === "message1" && (
                    <motion.div
                        key="msg1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 pointer-events-auto"
                    >
                        <h2 className="text-3xl md:text-5xl font-bold text-white tracking-widest text-center mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                            BUILDING INTELLIGENT SYSTEMS
                        </h2>
                        <div className="h-[1px] w-24 bg-orange-500/50 mb-4" />
                        <p className="text-orange-400 text-lg md:text-xl tracking-[0.5em] uppercase font-mono">
                            Let’s Build the Future
                        </p>
                    </motion.div>
                )}

                {endSequenceState === "final_fade" && (
                    <motion.div
                        key="final"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 2, ease: "easeInOut" }}
                        className="fixed inset-0 z-[110] bg-black flex items-center justify-center pointer-events-auto"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, duration: 1.5 }}
                            className="text-center"
                        >
                            <h1 className="text-4xl md:text-7xl font-bold text-white tracking-widest drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]">
                                THANKS FOR WATCHING
                            </h1>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Contact section (last) */}


            <footer className="flex justify-between items-end text-[10px] md:text-xs tracking-wider text-white/40 z-20">
                <span>EST. 2024</span>
                <span>{Math.round(scrollProgress * 100)}%</span>
            </footer>
        </div>
    );
}
