"use client";

import { useEffect, useRef } from "react";

/**
 * Video demo dentro un telefono. Non scarica niente finché non è vicino allo schermo,
 * parte solo quando si vede, si ferma quando esce. Muto, in loop, playsinline.
 * La misura è fissa (9:16): quando carica non sposta nulla.
 */
export default function VideoDemo({
  slug,
  titolo,
  colore,
  className,
}: {
  slug: string;
  titolo: string;
  colore?: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload === "none") {
            v.preload = "auto";
            v.src = `/demo/${slug}.mp4`;
          }
          if (!fermo) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [slug]);

  return (
    <div className={`telefono ${className ?? ""}`} style={{ backgroundColor: colore }}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={`/demo/${slug}.jpg`}
        aria-label={`Video demo: ${titolo}`}
        disablePictureInPicture
      />
    </div>
  );
}
