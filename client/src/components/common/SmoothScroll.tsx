import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, search } = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1, // স্ক্রলিং স্পিড (১.০ থেকে ১.২ সবচেয়ে ন্যাচারাল লাগে)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // রাউট বা ক্যাটাগরি পরিবর্তন হলে সাথে সাথে টপে নিয়ে যাবে
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, search]);

  return null;
}