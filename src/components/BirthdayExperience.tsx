'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  SlidersHorizontal,
  Share2,
  Check,
  Orbit,
  X,
} from 'lucide-react';
import { KitchenTimelineScene, TOTAL_DURATION } from './three/KitchenTimelineScene';
import { BlueSkyHeartScene } from './three/BlueSkyHeartScene';
import { birthdayAudio } from '@/lib/audio';

interface BirthdayExperienceProps {
  initialName?: string;
  initialWish?: string;
}

export function BirthdayExperience({
  initialName = 'Alex',
  initialWish = 'Wishing you a year overflowing with joy, magic, and sweet surprises!',
}: BirthdayExperienceProps) {
  const [recipientName, setRecipientName] = useState(initialName);
  const [customWish, setCustomWish] = useState(initialWish);
  const [draftName, setDraftName] = useState(initialName);
  const [draftWish, setDraftWish] = useState(initialWish);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [wipeProgress, setWipeProgress] = useState(0);
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [orbitEnabled, setOrbitEnabled] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [seekRequest, setSeekRequest] = useState<{ time: number; seq: number } | null>(null);

  const currentTimeRef = useRef(0);

  // Sync URL search params on mount if provided
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const n = params.get('name');
    const w = params.get('wish');
    if (n) {
      setRecipientName(n);
      setDraftName(n);
    }
    if (w) {
      setCustomWish(w);
      setDraftWish(w);
    }
  }, []);

  // Audio cue trigger
  useEffect(() => {
    birthdayAudio.setMuted(isMuted);
    birthdayAudio.updateForTime(currentTime, isPlaying);
  }, [currentTime, isPlaying, isMuted]);

  const handleStartOrToggle = useCallback(() => {
    birthdayAudio.unlock();
    if (!hasStarted) {
      setHasStarted(true);
      setIsEnded(false);
      birthdayAudio.resetCues();
      setIsPlaying(true);
      return;
    }
    if (isEnded) {
      setIsEnded(false);
      birthdayAudio.resetCues();
      setSeekRequest((prev) => ({ time: 0, seq: (prev?.seq ?? 0) + 1 }));
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  }, [hasStarted, isEnded]);

  const handleReplay = useCallback(() => {
    birthdayAudio.unlock();
    birthdayAudio.resetCues();
    setHasStarted(true);
    setIsEnded(false);
    setOrbitEnabled(false);
    setSeekRequest((prev) => ({ time: 0, seq: (prev?.seq ?? 0) + 1 }));
    setIsPlaying(true);
  }, []);

  const handleSeek = useCallback((t: number) => {
    birthdayAudio.resetCues();
    setIsEnded(t >= TOTAL_DURATION - 0.1);
    setSeekRequest((prev) => ({ time: t, seq: (prev?.seq ?? 0) + 1 }));
    setCurrentTime(t);
  }, []);

  const handleComplete = useCallback(() => {
    setIsPlaying(false);
    setIsEnded(true);
  }, []);

  const handleApplyCustomization = (e: React.FormEvent) => {
    e.preventDefault();
    const nextName = draftName.trim() || 'Friend';
    const nextWish = draftWish.trim() || initialWish;
    setRecipientName(nextName);
    setCustomWish(nextWish);
    setShowCustomize(false);
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('name', recipientName);
    url.searchParams.set('wish', customWish);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  // Progressive birthday messages timed to story beats without obscuring the pot or character
  const progressiveMessage = useMemo(() => {
    if (!hasStarted) return null;
    if (currentTime >= 0.4 && currentTime < 3.4) {
      return {
        eyebrow: 'Secret Recipe',
        text: `Chef Dino is preparing something special for ${recipientName}...`,
      };
    }
    if (currentTime >= 4.2 && currentTime < 6.6) {
      return {
        eyebrow: 'A Pinch of Magic',
        text: 'Stirring in sweet memories, laughter & warm wishes ✨',
      };
    }
    if (currentTime >= 6.7 && currentTime < 8.9) {
      return {
        eyebrow: 'Almost Ready!',
        text: 'Ooh! Look what just appeared inside...',
      };
    }
    if (currentTime >= 9.1 && currentTime < 15.7) {
      return {
        eyebrow: `Happy Birthday, ${recipientName}! 🎂`,
        text: customWish,
      };
    }
    if (currentTime >= 16.2 && currentTime < 19.3) {
      return {
        eyebrow: 'With Love',
        text: `Sending you the biggest heart today, ${recipientName}! 💛`,
      };
    }
    return null;
  }, [hasStarted, currentTime, recipientName, customWish]);

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `00:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#130f0d] via-[#1b1512] to-[#0b0908] text-white select-none">
      {/* Soft ambient background glow on desktop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,198,66,0.12)_0%,transparent_65%)]" />

      {/* Main 9:16 Vertical Theater Stage (full-screen on mobile, crisp phone-ratio frame on desktop) */}
      <div className="relative h-screen w-full max-w-[460px] overflow-hidden bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:h-[92vh] sm:max-h-[860px] sm:rounded-[32px] sm:border sm:border-white/10">
        {/* SCENE 1: Kitchen Cooking & Pot Reveal */}
        <div className="absolute inset-0">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ fov: 42, near: 0.05, far: 30, position: [0, 0.36, 1.32] }}
            gl={{ antialias: true, toneMappingExposure: 1.05 }}
          >
            <KitchenTimelineScene
              recipientName={recipientName}
              isPlaying={isPlaying}
              playbackRate={playbackRate}
              orbitEnabled={orbitEnabled}
              seekRequest={seekRequest}
              currentTimeRef={currentTimeRef}
              onTimeUpdate={setCurrentTime}
              onWipeUpdate={setWipeProgress}
              onFadeUpdate={setFadeOpacity}
              onComplete={handleComplete}
            />
          </Canvas>
        </div>

        {/* SCENE 2: Blue-Sky Close-Up Heart Pose (Left-to-Right Horizontal Wipe) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: `inset(0 ${(1 - wipeProgress) * 100}% 0 0)`,
            visibility: wipeProgress > 0.001 ? 'visible' : 'hidden',
          }}
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ fov: 40, near: 0.05, far: 30, position: [0, 0.56, 1.18] }}
            gl={{ antialias: true }}
          >
            <BlueSkyHeartScene currentTimeRef={currentTimeRef} />
          </Canvas>
        </div>

        {/* Final Fade to Black Overlay (19.2s - 20.3s) */}
        <div
          className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-100"
          style={{ opacity: fadeOpacity }}
        />

        {/* Top Bar: Title Pill & Customize / Audio Controls */}
        <div className="absolute top-0 right-0 left-0 z-20 flex items-center justify-between p-4">
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>For {recipientName}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOrbitEnabled((v) => !v)}
              title="Toggle 3D Free-Look Orbit"
              className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
                orbitEnabled
                  ? 'border-amber-400 bg-amber-400/25 text-amber-200'
                  : 'border-white/15 bg-black/45 text-white/85 hover:bg-black/65'
              }`}
            >
              <Orbit className="h-4 w-4" />
            </button>
            <button
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/85 backdrop-blur-md transition hover:bg-black/65"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setShowCustomize(true)}
              title="Personalize Name & Wish"
              className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-black/65"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Progressive Personalized Birthday Message Toast (positioned high/low to never block the pot or face) */}
        {progressiveMessage && !isEnded && (
          <div className="pointer-events-none absolute top-15 right-4 left-4 z-10 flex justify-center">
            <div className="max-w-[92%] rounded-2xl border border-white/15 bg-black/45 px-4 py-2.5 text-center shadow-lg backdrop-blur-md transition-all duration-300">
              <p className="text-[10px] font-semibold tracking-widest text-amber-300 uppercase">
                {progressiveMessage.eyebrow}
              </p>
              <p className="mt-0.5 text-xs leading-snug font-medium text-white/95 sm:text-sm">
                {progressiveMessage.text}
              </p>
            </div>
          </div>
        )}

        {/* Tap-to-Start Overlay (before first play) */}
        {!hasStarted && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/45 p-6 text-center backdrop-blur-[2px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/15 px-3.5 py-1 text-xs font-medium text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive 3D Birthday Surprise
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Chef Dino&apos;s Surprise
            </h1>
            <p className="mt-2 max-w-[280px] text-sm text-white/80">
              A special 3D birthday wish cooked up just for{' '}
              <span className="font-semibold text-amber-300">{recipientName}</span>.
            </p>
            <button
              onClick={handleStartOrToggle}
              className="mt-6 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-7 py-3.5 text-sm font-bold text-zinc-950 shadow-[0_8px_30px_rgba(251,191,36,0.4)] transition hover:scale-105 active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Birthday Surprise
            </button>
          </div>
        )}

        {/* Final End-Card Overlay after fade-to-black */}
        {isEnded && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 p-6 text-center backdrop-blur-sm">
            <div className="mb-3 text-4xl">🎂</div>
            <h2 className="text-2xl font-bold text-white">
              Happy Birthday, <span className="text-amber-300">{recipientName}</span>!
            </h2>
            <p className="mt-3 max-w-[300px] text-sm leading-relaxed text-white/80">
              {customWish}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleReplay}
                className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
                Replay
              </button>
              <button
                onClick={() => setShowCustomize(true)}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Customize
              </button>
              <button
                onClick={handleShareLink}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
              >
                {copiedLink ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                {copiedLink ? 'Copied!' : 'Share'}
              </button>
            </div>
          </div>
        )}

        {/* Bottom Interactive Playback & Scrubber Bar */}
        {hasStarted && (
          <div className="absolute right-3 bottom-3 left-3 z-20 rounded-2xl border border-white/12 bg-black/55 px-3.5 py-2.5 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleStartOrToggle}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-zinc-950 transition hover:bg-amber-300"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              </button>

              <input
                type="range"
                min={0}
                max={TOTAL_DURATION}
                step={0.05}
                value={currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-amber-400"
                aria-label="Timeline scrubber"
              />

              <span className="shrink-0 font-mono text-[11px] text-white/75">
                {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
              </span>

              <button
                onClick={() => setPlaybackRate((r) => (r === 1 ? 0.75 : 1))}
                className="shrink-0 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/85 hover:bg-white/20"
                title="Toggle Playback Speed"
              >
                {playbackRate}x
              </button>

              <button
                onClick={handleReplay}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/80 hover:bg-white/15"
                title="Replay"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Customize Modal */}
        {showCustomize && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm">
            <form
              onSubmit={handleApplyCustomization}
              className="w-full max-w-[340px] rounded-2xl border border-white/15 bg-zinc-900 p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Personalize Surprise</h3>
                <button
                  type="button"
                  onClick={() => setShowCustomize(false)}
                  className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-white/70">
                    Birthday Person&apos;s Name (shown inside the pot)
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="e.g. Sarah"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/70">
                    Personal Birthday Message
                  </label>
                  <textarea
                    rows={3}
                    maxLength={140}
                    value={draftWish}
                    onChange={(e) => setDraftWish(e.target.value)}
                    className="mt-1 w-full resize-none rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-white/85 hover:bg-white/10"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copiedLink ? 'Link Copied' : 'Copy Link'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-300"
                >
                  Apply & Update Pot
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
