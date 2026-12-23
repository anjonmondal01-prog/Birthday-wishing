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

const DEFAULT_BIRTHDAY_WISH = `Happy birthday to the one who is never late,
who waits without complaint,
wise as dusk, playful as morning.

May you grow as rivers do,
patient with every stone, yet never still.
When the night runs long, do not put down your lamp.
Success is a shy guest, but it comes to the door left open.

And may your smile survive it all.
I have grown rather fond of looking for it.

Some wishes are meant to arrive quietly,
and leave a little wonder behind.`;

export function BirthdayExperience({
  initialName = 'Shovon',
  initialWish = DEFAULT_BIRTHDAY_WISH,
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
        key: 'beat-1',
        eyebrow: 'Act I · Secret Recipe',
        text: `Chef Dino is preparing something special for ${recipientName}…`,
        isPoetry: false,
      };
    }
    if (currentTime >= 4.2 && currentTime < 6.6) {
      return {
        key: 'beat-2',
        eyebrow: 'Act II · A Pinch of Magic',
        text: 'Stirring in sweet memories, warmth, and quiet wonder.',
        isPoetry: false,
      };
    }
    if (currentTime >= 6.7 && currentTime < 8.9) {
      return {
        key: 'beat-3',
        eyebrow: 'Act III · The Reveal',
        text: 'Look closely at what just appeared inside the pot…',
        isPoetry: false,
      };
    }
    if (currentTime >= 9.1 && currentTime < 15.7) {
      // Split multi-stanza wishes so each stanza appears cleanly like cinema subtitles
      const stanzas = customWish
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const count = Math.max(stanzas.length, 1);
      const progress = Math.min(0.999, Math.max(0, (currentTime - 9.1) / (15.7 - 9.1)));
      const stanzaIndex = Math.floor(progress * count);
      return {
        key: `beat-4-stanza-${stanzaIndex}`,
        eyebrow: `Happy Birthday, ${recipientName}`,
        text: stanzas[stanzaIndex] ?? customWish,
        isPoetry: true,
        stanzaIndex,
        stanzaTotal: count,
      };
    }
    if (currentTime >= 16.2 && currentTime < 19.3) {
      return {
        key: 'beat-5',
        eyebrow: 'Finale · With Love',
        text: `Sending you the warmest light today, ${recipientName}.`,
        isPoetry: false,
      };
    }
    return null;
  }, [hasStarted, currentTime, recipientName, customWish]);

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `00:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#080706] text-white select-none">
      {/* Cinematic ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(217,155,67,0.14)_0%,transparent_55%),radial-gradient(ellipse_at_bottom,rgba(120,72,32,0.14)_0%,transparent_60%)]" />

      {/* Main 9:16 Vertical Theater Stage (full-screen on mobile, crisp cinema frame on desktop) */}
      <div className="relative h-screen w-full max-w-[460px] overflow-hidden bg-black shadow-[0_30px_100px_rgba(0,0,0,0.92)] ring-1 ring-white/10 sm:h-[92vh] sm:max-h-[860px] sm:rounded-[36px]">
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

        {/* Subtle Cinema Edge Vignette & Top/Bottom Scrims for HUD Legibility */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(0,0,0,0.42)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

        {/* Top Hairline Cinema Progress Bar */}
        {hasStarted && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2.5px] bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)] transition-[width] duration-100"
              style={{ width: `${Math.min(100, (currentTime / TOTAL_DURATION) * 100)}%` }}
            />
          </div>
        )}

        {/* Final Fade to Black Overlay (19.2s - 20.3s) */}
        <div
          className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-100"
          style={{ opacity: fadeOpacity }}
        />

        {/* Top Bar: Title Pill & Customize / Audio Controls */}
        <div className="absolute top-0 right-0 left-0 z-20 flex items-center justify-between p-4">
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-medium tracking-wide text-amber-50/95 shadow-sm backdrop-blur-xl">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
            <span>For {recipientName}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setOrbitEnabled((v) => !v)}
              title="Toggle 3D Free-Look Orbit"
              className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 ${
                orbitEnabled
                  ? 'border-amber-400/70 bg-amber-400/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                  : 'border-white/15 bg-black/40 text-white/80 hover:border-white/30 hover:bg-black/65 hover:text-white'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white/80 backdrop-blur-xl transition-all duration-200 hover:border-white/30 hover:bg-black/65 hover:text-white"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => setShowCustomize(true)}
              title="Personalize Name & Wish"
              className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 text-xs font-medium text-white/90 backdrop-blur-xl transition-all duration-200 hover:border-white/30 hover:bg-black/65 hover:text-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300/90" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {/* Progressive Personalized Birthday Subtitles (positioned high to never obscure the pot or face) */}
        {progressiveMessage && !isEnded && (
          <div className="pointer-events-none absolute top-16 right-4 left-4 z-10 flex justify-center">
            <div
              key={progressiveMessage.key}
              className="animate-cinema-in max-w-[92%] rounded-2xl border border-white/12 bg-black/55 px-4 py-2.5 text-center shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            >
              <p className="text-[10px] font-semibold tracking-[0.2em] text-amber-300/95 uppercase">
                {progressiveMessage.eyebrow}
              </p>
              <p
                className={`mt-1 whitespace-pre-line text-white/95 ${
                  progressiveMessage.isPoetry
                    ? 'font-serif text-[15px] leading-snug italic sm:text-base'
                    : 'text-xs leading-snug font-medium sm:text-sm'
                }`}
              >
                {progressiveMessage.text}
              </p>
              {'stanzaTotal' in progressiveMessage &&
                typeof progressiveMessage.stanzaTotal === 'number' &&
                progressiveMessage.stanzaTotal > 1 && (
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    {Array.from({ length: progressiveMessage.stanzaTotal }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1 rounded-full transition-all duration-300 ${
                          idx === progressiveMessage.stanzaIndex
                            ? 'w-4 bg-amber-300'
                            : 'w-1.5 bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Tap-to-Start Cinematic Title Card */}
        {!hasStarted && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-black/55 via-black/45 to-black/75 p-7 text-center backdrop-blur-[3px]">
            <div className="animate-cinema-in flex flex-col items-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-[10px] font-semibold tracking-[0.22em] text-amber-200/95 uppercase backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-amber-300" />
                A 3D Birthday Keepsake
              </div>

              <h1 className="font-serif text-4xl font-semibold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] sm:text-[42px]">
                Chef Dino&apos;s Surprise
              </h1>

              <div className="my-3.5 flex items-center gap-3 text-amber-300/60">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-amber-300/60" />
                <span className="text-[10px]">✦</span>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-300/60" />
              </div>

              <p className="max-w-[290px] text-sm leading-relaxed text-white/80">
                Prepared with warmth and a quiet wish for{' '}
                <span className="font-serif text-lg font-semibold italic text-amber-300">
                  {recipientName}
                </span>
                .
              </p>

              <button
                onClick={handleStartOrToggle}
                className="group mt-7 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-7 py-3.5 text-sm font-semibold tracking-wide text-zinc-950 shadow-[0_10px_35px_rgba(251,191,36,0.38)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_14px_40px_rgba(251,191,36,0.52)] active:scale-95"
              >
                <Play className="h-4 w-4 fill-current transition-transform duration-300 group-hover:translate-x-0.5" />
                Begin Experience
              </button>
              <p className="mt-3 text-[11px] tracking-wide text-white/50">
                20s interactive 3D short · Sound recommended
              </p>
            </div>
          </div>
        )}

        {/* Final Cinematic Keepsake End-Card after fade-to-black */}
        {isEnded && (
          <div className="absolute inset-0 z-30 flex flex-col bg-gradient-to-b from-[#0b0908]/95 via-[#120e0b]/95 to-[#080706]/98 px-6 pt-16 pb-20 backdrop-blur-md">
            <div className="cinema-scroll animate-cinema-in my-auto max-h-full overflow-y-auto px-1 py-2 text-center">
              <p className="text-[10px] font-semibold tracking-[0.26em] text-amber-300/85 uppercase">
                A Wish For
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Happy Birthday,{' '}
                <span className="italic text-amber-300">{recipientName}</span>
              </h2>

              <div className="mx-auto my-4 flex items-center justify-center gap-3 text-amber-300/55">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-amber-300/50" />
                <span className="text-[10px]">✦</span>
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-300/50" />
              </div>

              <div className="relative mx-auto max-w-[348px] rounded-2xl border border-amber-200/15 bg-white/[0.035] px-5 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm">
                <p className="whitespace-pre-line font-serif text-[16.5px] leading-[1.64] tracking-[0.01em] text-amber-50/95 sm:text-[17.5px]">
                  {customWish}
                </p>
                <p className="mt-4 font-serif text-xs italic tracking-wider text-amber-300/75">
                  — With warmest wishes —
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={handleReplay}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-5 py-2.5 text-xs font-bold tracking-wide text-zinc-950 shadow-[0_6px_24px_rgba(251,191,36,0.3)] transition hover:brightness-105 active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay
                </button>
                <button
                  onClick={() => setShowCustomize(true)}
                  className="flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-medium text-white/90 transition hover:border-white/30 hover:bg-white/15"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
                  Customize
                </button>
                <button
                  onClick={handleShareLink}
                  className="flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-medium text-white/90 transition hover:border-white/30 hover:bg-white/15"
                >
                  {copiedLink ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5 text-amber-300" />
                  )}
                  {copiedLink ? 'Copied' : 'Share'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Free-Look 3D Orbit Hint */}
        {hasStarted && orbitEnabled && !isEnded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center">
            <div className="rounded-full border border-amber-300/25 bg-black/60 px-3 py-1 text-[10px] font-medium tracking-wider text-amber-200/90 uppercase backdrop-blur-md">
              3D Free-Look Active · Drag to Orbit
            </div>
          </div>
        )}

        {/* Bottom Interactive Cinema Playback & Scrubber Bar */}
        {hasStarted && (
          <div className="absolute right-3.5 bottom-3.5 left-3.5 z-20 rounded-full border border-white/12 bg-black/55 px-3.5 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleStartOrToggle}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-zinc-950 transition hover:bg-amber-300 active:scale-95"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              </button>

              <input
                type="range"
                min={0}
                max={TOTAL_DURATION}
                step={0.05}
                value={currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #fbbf24 ${(currentTime / TOTAL_DURATION) * 100}%, rgba(255,255,255,0.18) ${(currentTime / TOTAL_DURATION) * 100}%)`,
                }}
                className="h-1 w-full cursor-pointer appearance-none rounded-full accent-amber-300"
                aria-label="Timeline scrubber"
              />

              <span className="shrink-0 font-mono text-[11px] tracking-tight text-white/75">
                {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
              </span>

              <button
                onClick={() => setPlaybackRate((r) => (r === 1 ? 0.75 : 1))}
                className="shrink-0 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] text-white/85 transition hover:bg-white/20"
                title="Toggle Playback Speed"
              >
                {playbackRate}x
              </button>

              <button
                onClick={handleReplay}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
                title="Replay"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Customize Modal */}
        {showCustomize && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-5 backdrop-blur-md">
            <form
              onSubmit={handleApplyCustomization}
              className="animate-cinema-in w-full max-w-[360px] rounded-3xl border border-white/15 bg-zinc-950/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-amber-300/80 uppercase">
                    Personalize
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-white">
                    Name &amp; Birthday Letter
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomize(false)}
                  className="rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-[11px] font-medium tracking-wide text-white/70">
                    Recipient Name (engraved inside the pot)
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="e.g. Shovon"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white outline-none transition focus:border-amber-400/80 focus:bg-white/[0.07]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-wide text-white/70">
                    Birthday Message / Poem
                  </label>
                  <textarea
                    rows={7}
                    maxLength={800}
                    value={draftWish}
                    onChange={(e) => setDraftWish(e.target.value)}
                    className="cinema-scroll mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 font-serif text-[15px] leading-relaxed text-white outline-none transition focus:border-amber-400/80 focus:bg-white/[0.07]"
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-white/85 transition hover:bg-white/10"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5 text-amber-300" />}
                  {copiedLink ? 'Link Copied' : 'Copy Link'}
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gradient-to-r from-amber-300 to-amber-400 px-5 py-2 text-xs font-bold text-zinc-950 transition hover:brightness-105"
                >
                  Apply &amp; Update
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
