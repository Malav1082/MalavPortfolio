"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

export default function ScrollDriver() {
    const setScrollProgress = useStore((s) => s.setScrollProgress);

    useEffect(() => {
        if (typeof window === "undefined") return;
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        setScrollProgress(0);
        window.scrollTo(0, 0);
        const t = setTimeout(() => window.scrollTo(0, 0), 0);
        return () => clearTimeout(t);
    }, [setScrollProgress]);

    useEffect(() => {
        const update = () => {
            const scrollTop =
                typeof window !== "undefined"
                    ? window.scrollY ?? document.documentElement.scrollTop
                    : 0;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
            setScrollProgress(progress);
        };

        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, [setScrollProgress]);

    return null;
}

// Custom boundaries to control when content appears
// 0: Walk (0 - 0.12)
// 1: Sit/Ignition (0.12 - 0.24) - Reduced wait time
// 2: Checkpoint 1 (0.24 - 0.40) - Content starts here
// 3: Checkpoint 2 (0.40 - 0.55)
// 4: Checkpoint 3 (0.55 - 0.70)
// 5: Checkpoint 4 (0.70 - 0.85)
// 6: Contact (0.85 - 1.00)
const SECTION_BOUNDARIES = [0, 0.12, 0.24, 0.40, 0.55, 0.70, 0.85, 1.0];

export function useScrollSection(): { section: number; progressInSection: number } {
    const scrollProgress = useStore((s) => s.scrollProgress);

    // Find current section
    let section = 0;
    for (let i = 0; i < SECTION_BOUNDARIES.length - 1; i++) {
        if (scrollProgress >= SECTION_BOUNDARIES[i] && scrollProgress < SECTION_BOUNDARIES[i + 1]) {
            section = i;
            break;
        }
    }
    // Handle edge case 1.0
    if (scrollProgress >= 1) section = SECTION_BOUNDARIES.length - 2;

    const start = SECTION_BOUNDARIES[section];
    const end = SECTION_BOUNDARIES[section + 1];

    const progressInSection = (scrollProgress - start) / (end - start);

    return { section, progressInSection };
}
