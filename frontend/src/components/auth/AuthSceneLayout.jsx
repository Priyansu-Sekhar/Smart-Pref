import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

const STUDY_TIPS = [
  'Study +2 hrs/day lifts predicted scores by ~4.7 pts.',
  'Consistent 7.5–8.5h sleep is the #2 accuracy booster.',
  'Attendance above 85% shields against exam variance.',
  'Lower stress (≤ 4/10) unlocks top-tier O & E grades.',
];

/**
 * Shared atmospheric Sign-In / Sign-Up backdrop with the animated pixel-art
 * study room, smoky blurred edges, mouse parallax, and interactive hotspots.
 */
export default function AuthSceneLayout({ children, onDeskClick }) {
  const [sceneAnimated, setSceneAnimated] = useState(true);
  const [lampWarm, setLampWarm] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [sceneToast, setSceneToast] = useState('');
  const [bubbleBurst, setBubbleBurst] = useState(0);
  const [petHeartKey, setPetHeartKey] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const triggerSceneToast = (msg) => {
    setSceneToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setSceneToast('');
    }, 3200);
  };

  const handleMouseMove = (e) => {
    if (!sceneAnimated) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: Math.round(nx * -10), y: Math.round(ny * -5) });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="min-h-screen relative flex flex-col items-center justify-start pt-5 sm:pt-8 pb-28 sm:pb-36 md:pb-40 bg-white dark:bg-[#090A0D] overflow-hidden px-4 transition-colors"
    >
      {/* Living Pixel-Art Study Room Panorama */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden bg-gradient-to-b from-white via-[#B8CCD2]/45 to-transparent dark:from-[#090A0D] dark:via-[#141B22]/60 dark:to-transparent">
        <div
          className="relative w-full max-w-[1400px] aspect-[1000/267] overflow-hidden transition-transform duration-300 ease-out"
          style={{
            transform: sceneAnimated
              ? `translate3d(${parallax.x}px, 0px, 0)`
              : 'none',
          }}
        >
          <img
            src={`${import.meta.env.BASE_URL}signin_pixel_room.png`}
            alt="Interactive pixel-art study desk room"
            style={{ imageRendering: 'pixelated' }}
            className="w-full h-auto block select-none pointer-events-none dark:opacity-65"
          />

          {/* Ambient Sunbeam through Left Window */}
          <div
            className={`pointer-events-none absolute left-[10%] top-[16%] w-[20%] h-[58%] bg-gradient-to-br from-amber-100/25 via-white/10 to-transparent skew-x-12 ${
              sceneAnimated ? 'animate-pulse' : 'opacity-40'
            }`}
          />

          {/* Interactive Hotspot 1: Sticky-Note Study Board */}
          <button
            type="button"
            onClick={() => {
              const next = (tipIndex + 1) % STUDY_TIPS.length;
              setTipIndex(next);
              triggerSceneToast(`Board Tip: ${STUDY_TIPS[next]}`);
            }}
            title="Click study board for an academic insight"
            aria-label="Study board academic tip"
            className="group absolute left-[25.5%] top-[23%] w-[14.5%] h-[28%] rounded-sm hover:ring-2 hover:ring-amber-300/80 hover:bg-amber-200/10 transition cursor-pointer"
          >
            <span className="sr-only">Inspect study board tip</span>
          </button>

          {/* Interactive Hotspot 2: Monitor & Desk Lamp */}
          <button
            type="button"
            onClick={() => {
              setLampWarm((v) => !v);
              onDeskClick?.();
              triggerSceneToast('Model Online: RandomForest (R² 0.931) — Ready');
            }}
            title="Click desk monitor or lamp"
            aria-label="Monitor and desk lamp"
            className="group absolute left-[41%] top-[34%] w-[13.5%] h-[26%] rounded-sm hover:ring-2 hover:ring-sky-300/80 transition cursor-pointer"
          >
            <span
              className={`pointer-events-none absolute left-[20%] top-[18%] w-[36%] h-[40%] bg-sky-300/30 blur-sm ${
                sceneAnimated ? 'animate-pulse' : ''
              }`}
            />
            {lampWarm && (
              <span
                className={`pointer-events-none absolute right-[8%] top-[14%] w-[32%] h-[42%] rounded-full bg-amber-300/45 blur-md ${
                  sceneAnimated ? 'animate-pulse' : ''
                }`}
              />
            )}
          </button>

          {/* Interactive Hotspot 3: Sleeping Dog under Desk */}
          <button
            type="button"
            onClick={() => {
              setPetHeartKey((k) => k + 1);
              triggerSceneToast('Study buddy says good luck on exams!');
            }}
            title="Say hi to your study buddy"
            aria-label="Study dog"
            className="absolute left-[46.5%] top-[73%] w-[6.5%] h-[16%] rounded-sm hover:bg-white/10 transition cursor-pointer"
          >
            {petHeartKey > 0 && (
              <span
                key={petHeartKey}
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-rose-500 text-xs font-bold animate-pixel-heart select-none"
              >
                ♥
              </span>
            )}
          </button>

          {/* Interactive Hotspot 4: Pixel Aquarium */}
          <button
            type="button"
            onClick={() => {
              setBubbleBurst((b) => b + 1);
              triggerSceneToast('Aquarium refreshed — stay calm & keep stress ≤ 4/10');
            }}
            title="Click aquarium to spawn bubbles"
            aria-label="Interactive pixel aquarium"
            className="absolute left-[62.5%] top-[32%] w-[18%] h-[21%] overflow-hidden hover:ring-2 hover:ring-emerald-300/80 transition cursor-pointer"
          >
            <span
              className={`pointer-events-none absolute top-[38%] left-[18%] w-2.5 h-1.5 bg-amber-300 shadow-[2px_0_0_#f97316] ${
                sceneAnimated ? 'animate-pixel-fish' : ''
              }`}
            />
            <span
              className={`pointer-events-none absolute bottom-[12%] left-[22%] w-1 h-1 bg-white/85 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            <span
              style={{ animationDelay: '0.9s' }}
              className={`pointer-events-none absolute bottom-[10%] left-[48%] w-1.5 h-1.5 bg-cyan-100/80 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            <span
              style={{ animationDelay: '1.7s' }}
              className={`pointer-events-none absolute bottom-[14%] left-[76%] w-1 h-1 bg-white/90 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            {bubbleBurst > 0 && (
              <span
                key={bubbleBurst}
                className="pointer-events-none absolute bottom-[8%] left-[36%] w-1.5 h-1.5 bg-white animate-pixel-bubble"
              />
            )}
          </button>
        </div>

        {/* Top Atmospheric White Mist Blend */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28 bg-gradient-to-b from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />

        {/* Left Smoky + Feathered Blur Edge */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-44 md:w-60 backdrop-blur-md"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 sm:w-52 md:w-64 bg-gradient-to-r from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />
        <div
          className={`pointer-events-none absolute -left-10 bottom-0 w-44 sm:w-64 h-44 sm:h-56 rounded-full bg-white/80 dark:bg-[#090A0D]/75 blur-2xl ${
            sceneAnimated ? 'animate-smoke-left' : ''
          }`}
        />

        {/* Right Smoky + Feathered Blur Edge */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-44 md:w-60 backdrop-blur-md"
          style={{
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 sm:w-52 md:w-64 bg-gradient-to-l from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />
        <div
          className={`pointer-events-none absolute -right-10 bottom-0 w-44 sm:w-64 h-44 sm:h-56 rounded-full bg-white/80 dark:bg-[#090A0D]/75 blur-2xl ${
            sceneAnimated ? 'animate-smoke-right' : ''
          }`}
        />
      </div>

      {/* Live Scene Feedback Pill + Motion Toggle */}
      <div className="fixed bottom-3 right-3 z-20 flex items-center gap-2">
        {sceneToast && (
          <div className="px-3 py-1.5 rounded-full bg-[#111215]/85 dark:bg-white/90 text-white dark:text-[#111215] text-[11px] font-semibold backdrop-blur-md shadow-md animate-fadeIn">
            {sceneToast}
          </div>
        )}
        <button
          type="button"
          onClick={() => setSceneAnimated((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#13151C]/80 backdrop-blur-md border border-black/[0.06] dark:border-white/10 text-[11px] font-semibold text-gray-700 dark:text-gray-200 shadow-sm hover:bg-white dark:hover:bg-[#1C1F2B] transition"
          title="Toggle live room animation"
        >
          {sceneAnimated ? (
            <>
              <Pause className="w-3 h-3 text-emerald-500" />
              <span>Live Scene</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-gray-400" />
              <span>Paused</span>
            </>
          )}
        </button>
      </div>

      {/* Centered Stacked Glassmorphic Cards */}
      <div className="relative z-10 w-full max-w-[460px] space-y-3">
        {children}
      </div>
    </div>
  );
}
