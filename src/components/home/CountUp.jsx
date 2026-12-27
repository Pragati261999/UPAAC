import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

// Counts a number up from zero the first time it scrolls into view.
export default function CountUp({ value, duration = 1500 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const numeric = typeof value === "number" && Number.isFinite(value);
  const [display, setDisplay] = useState(numeric ? 0 : value);

  useEffect(() => {
    if (!inView || !numeric) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, numeric, value, duration]);

  return <span ref={ref}>{numeric ? display.toLocaleString("en-IN") : value}</span>;
}