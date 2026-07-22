"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  Heart,
  Share2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { MediaItem } from "@/lib/types/media";
import { cn } from "@/lib/utils/cn";
import { VideoPlayer } from "./VideoPlayer";

interface MediaViewerProps {
  items: MediaItem[];
  activeIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function MediaViewer({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: MediaViewerProps) {
  const [showInfo, setShowInfo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [liked, setLiked] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const item = items[activeIndex];

  const goNext = useCallback(() => {
    setZoom(1);
    onNavigate((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onNavigate]);

  const goPrev = useCallback(() => {
    setZoom(1);
    onNavigate((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onNavigate]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "i") setShowInfo((s) => !s);
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, goNext, goPrev]);

  if (!item) return null;

  const imageUrl = item.asset?.optimizedUrl ?? item.asset?.originalUrl;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 60) goPrev();
        if (delta < -60) goNext();
        touchStartX.current = null;
      }}
    >
      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="font-display text-lg text-white/90">RED ROOM</div>
        <div className="flex items-center gap-2">
          {item.type === "photo" && (
            <>
              <button
                onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
                className="rr-focus rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setZoom((z) => Math.min(3, z + 0.5))}
                className="rr-focus rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </>
          )}
          <button
            onClick={() => setLiked((l) => !l)}
            className="rr-focus rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Favorite"
          >
            <Heart className={cn("h-4 w-4", liked && "fill-rr-accent text-rr-accent")} />
          </button>
          <button
            onClick={() => navigator.clipboard?.writeText(window.location.href + "#" + item.slug)}
            className="rr-focus rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Share link"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowInfo((s) => !s)}
            className={cn(
              "rr-focus rounded-full p-2 hover:bg-white/10",
              showInfo ? "text-rr-accent" : "text-white/70 hover:text-white",
            )}
            aria-label="Toggle metadata"
          >
            <Info className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            className="rr-focus rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Close viewer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4">
        <button
          onClick={goPrev}
          className="rr-focus absolute left-2 z-20 rounded-full p-2 text-white/50 transition-colors hover:text-white sm:left-6"
          aria-label="Previous"
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full max-h-[80vh] w-full max-w-5xl items-center justify-center"
          >
            {item.type === "video" ? (
              <VideoPlayer item={item} />
            ) : (
              imageUrl && (
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={item.title}
                    fill
                    sizes="90vw"
                    className="object-contain transition-transform duration-300"
                    style={{ transform: `scale(${zoom})` }}
                    priority
                  />
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>

        <button
          onClick={goNext}
          className="rr-focus absolute right-2 z-20 rounded-full p-2 text-white/50 transition-colors hover:text-white sm:right-6"
          aria-label="Next"
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>

      {/* Metadata panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rr-glass relative z-20 border-t border-rr-border px-6 py-6 sm:px-10"
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:justify-between">
              <div>
                <h2 className="font-display text-2xl text-white">{item.title}</h2>
                {item.description && (
                  <p className="mt-2 max-w-md text-sm text-rr-muted">
                    {item.description}
                  </p>
                )}
                {item.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-rr-border px-2.5 py-1 text-[10px] uppercase tracking-wider text-rr-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-rr-muted sm:text-right">
                {item.camera.camera && (
                  <>
                    <dt className="text-rr-muted/70">Camera</dt>
                    <dd className="text-white/80">{item.camera.camera}</dd>
                  </>
                )}
                {item.camera.lens && (
                  <>
                    <dt className="text-rr-muted/70">Lens</dt>
                    <dd className="text-white/80">{item.camera.lens}</dd>
                  </>
                )}
                {item.camera.colorTheme && (
                  <>
                    <dt className="text-rr-muted/70">Color</dt>
                    <dd className="text-white/80">{item.camera.colorTheme}</dd>
                  </>
                )}
                <dt className="text-rr-muted/70">Views</dt>
                <dd className="text-white/80">{item.stats.views}</dd>
              </dl>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
