"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";

export default function SoundController() {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const isPlayingRef = useRef(false);

    useEffect(() => {
        // Create audio element
        const audio = new Audio("/music/bg-music.mp3");
        audio.loop = true;
        audio.volume = 0.2; // Low background volume
        audioRef.current = audio;

        const handleInteraction = () => {
            if (audioRef.current && !isPlayingRef.current) {
                audioRef.current.play().then(() => {
                    isPlayingRef.current = true;
                    // Remove listeners once playing
                    window.removeEventListener("click", handleInteraction);
                    window.removeEventListener("keydown", handleInteraction);
                    window.removeEventListener("touchstart", handleInteraction);
                }).catch(e => {
                    // Ignore autoplay errors, wait for next interaction
                    if (e.name !== "NotAllowedError") {
                        console.error("Audio play failed:", e);
                    }
                });
            }
        };

        window.addEventListener("click", handleInteraction);
        window.addEventListener("keydown", handleInteraction);
        window.addEventListener("touchstart", handleInteraction);

        return () => {
            window.removeEventListener("click", handleInteraction);
            window.removeEventListener("keydown", handleInteraction);
            window.removeEventListener("touchstart", handleInteraction);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    return null;
}
