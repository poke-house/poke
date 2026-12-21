const MENU_AUDIO_SRC = "/audio/poke_parole_menu.wav";
const CHALLENGE_AUDIO_SRC = "/audio/poke_parole_desafio.mp3";
const VICTORY_AUDIO_SRC = "/audio/poke_parole_vitoria.wav";
const SOUND_STORAGE_KEY = "poke_house_sound_enabled";

const MENU_VOLUME = 0.5;
const CHALLENGE_VOLUME = 0.5;
const VICTORY_VOLUME = 0.85;
const VICTORY_MIN_INTERVAL_MS = 400;
const MENU_FADE_OUT_MS = 800;

export type BackgroundTrack = "none" | "menu" | "challenge";

let sharedContext: AudioContext | null = null;
let menuAudio: HTMLAudioElement | null = null;
let challengeAudio: HTMLAudioElement | null = null;
let victoryAudio: HTMLAudioElement | null = null;

let desiredTrack: BackgroundTrack = "none";
let hasUserInteracted = false;
let interactionListenersAttached = false;
let trackPlayRequestId = 0;
let menuFadeRafId: number | null = null;
let menuFadeToken = 0;

let lastVictoryKey: string | null = null;
let lastVictoryTimestamp = 0;

type SoundListener = (enabled: boolean) => void;
const soundListeners = new Set<SoundListener>();

const readInitialSoundPreference = (): boolean => {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return stored !== "false";
  } catch {
    return true;
  }
};

let soundEnabled: boolean = readInitialSoundPreference();

const notifySoundListeners = () => {
  soundListeners.forEach((listener) => {
    try {
      listener(soundEnabled);
    } catch {
      // Ignore listener errors
    }
  });
};

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;

  if (!sharedContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      try {
        sharedContext = new AudioContextClass();
      } catch (error) {
        console.warn("Failed to create AudioContext:", error);
      }
    }
  }
  return sharedContext;
};

const getMenuAudio = (): HTMLAudioElement | null => {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;

  if (!menuAudio) {
    const audio = new Audio(MENU_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = MENU_VOLUME;
    audio.muted = !soundEnabled;
    menuAudio = audio;
  }

  return menuAudio;
};

const getChallengeAudio = (): HTMLAudioElement | null => {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;

  if (!challengeAudio) {
    const audio = new Audio(CHALLENGE_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = CHALLENGE_VOLUME;
    audio.muted = !soundEnabled;
    challengeAudio = audio;
  }

  return challengeAudio;
};

const getVictoryAudio = (): HTMLAudioElement | null => {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;

  if (!victoryAudio) {
    const audio = new Audio(VICTORY_AUDIO_SRC);
    audio.loop = false;
    audio.preload = "auto";
    audio.volume = VICTORY_VOLUME;
    audio.muted = !soundEnabled;
    victoryAudio = audio;
  }

  return victoryAudio;
};

const pauseAudioElement = (audio: HTMLAudioElement | null, resetTime: boolean) => {
  if (!audio) return;
  try {
    if (!audio.paused) {
      audio.pause();
    }
    if (resetTime) {
      audio.currentTime = 0;
    }
  } catch {
    // Ignore media pause/seek errors
  }
};

const restoreMenuVolume = () => {
  if (!menuAudio) return;
  try {
    menuAudio.volume = MENU_VOLUME;
  } catch {
    // Ignore read-only volume errors on devices without software volume control
  }
};

const cancelMenuFadeOut = () => {
  menuFadeToken += 1;
  if (menuFadeRafId !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(menuFadeRafId);
  }
  menuFadeRafId = null;
};

const removeFirstInteractionListeners = () => {
  if (typeof window === "undefined" || !interactionListenersAttached) return;
  interactionListenersAttached = false;
  window.removeEventListener("pointerdown", handleFirstInteraction, true);
  window.removeEventListener("touchstart", handleFirstInteraction, true);
  window.removeEventListener("click", handleFirstInteraction, true);
  window.removeEventListener("keydown", handleFirstInteraction, true);
};

const startDesiredBackgroundTrack = (options?: { restart?: boolean }) => {
  if (desiredTrack === "none" || !soundEnabled || !hasUserInteracted) return;

  cancelMenuFadeOut();

  const targetTrack = desiredTrack;
  const audio = targetTrack === "menu" ? getMenuAudio() : getChallengeAudio();
  if (!audio) return;

  // Enforce strict exclusivity: stop all other tracks before starting this one
  if (targetTrack === "menu") {
    pauseAudioElement(challengeAudio, true);
  } else {
    pauseAudioElement(menuAudio, false);
    restoreMenuVolume();
  }
  pauseAudioElement(victoryAudio, true);

  audio.loop = true;
  try {
    audio.volume = targetTrack === "menu" ? MENU_VOLUME : CHALLENGE_VOLUME;
  } catch {
    // Ignore read-only volume errors on devices without software volume control
  }
  audio.muted = false;

  if (options?.restart) {
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }
  }

  // Never trigger duplicate playback on the single audio instance
  if (!audio.paused) return;

  const reqId = ++trackPlayRequestId;
  try {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          // Guard against switching tracks, leaving, or muting while play() was resolving
          if (reqId !== trackPlayRequestId || desiredTrack !== targetTrack || !soundEnabled) {
            audio.pause();
          }
        })
        .catch(() => {
          // Autoplay was blocked; wait for the next valid user interaction
          if (reqId === trackPlayRequestId && desiredTrack === targetTrack && soundEnabled) {
            hasUserInteracted = false;
            attachFirstInteractionListeners();
          }
        });
    }
  } catch {
    if (reqId === trackPlayRequestId && desiredTrack === targetTrack && soundEnabled) {
      hasUserInteracted = false;
      attachFirstInteractionListeners();
    }
  }
};

function handleFirstInteraction(event?: Event) {
  if (
    event?.target &&
    typeof Element !== "undefined" &&
    event.target instanceof Element &&
    event.target.closest('[data-sound-toggle="true"]')
  ) {
    return;
  }

  hasUserInteracted = true;
  removeFirstInteractionListeners();

  if (sharedContext && sharedContext.state === "suspended") {
    sharedContext.resume().catch(() => {});
  }

  if (desiredTrack !== "none" && soundEnabled) {
    startDesiredBackgroundTrack();
  }
}

const attachFirstInteractionListeners = () => {
  if (typeof window === "undefined" || hasUserInteracted || interactionListenersAttached) return;
  interactionListenersAttached = true;
  window.addEventListener("pointerdown", handleFirstInteraction, { capture: true, passive: true });
  window.addEventListener("touchstart", handleFirstInteraction, { capture: true, passive: true });
  window.addEventListener("click", handleFirstInteraction, { capture: true, passive: true });
  window.addEventListener("keydown", handleFirstInteraction, { capture: true, passive: true });
};

export function getMenuDanceClock() {
  const a = menuAudio;
  return {
    active:
      !!a &&
      soundEnabled &&
      desiredTrack === "menu" &&
      !a.paused &&
      !a.muted &&
      a.volume > 0 &&
      a.readyState >= 2 &&
      !a.ended,
    currentTime: a?.currentTime ?? 0,
    trackDuration:
      a && Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 23.41465,
  };
}

export const setMenuMusicActive = (active: boolean): void => {
  cancelMenuFadeOut();

  if (!active) {
    if (desiredTrack === "menu") {
      desiredTrack = "none";
      trackPlayRequestId += 1;
    }
    pauseAudioElement(menuAudio, false);
    restoreMenuVolume();
    if (menuAudio && !soundEnabled) {
      menuAudio.muted = true;
    }
    return;
  }

  desiredTrack = "menu";
  pauseAudioElement(challengeAudio, true);
  pauseAudioElement(victoryAudio, true);
  restoreMenuVolume();

  if (!hasUserInteracted) {
    attachFirstInteractionListeners();
    return;
  }

  if (soundEnabled) {
    startDesiredBackgroundTrack();
  }
};

export const setChallengeMusicActive = (
  active: boolean,
  options?: { restart?: boolean }
): void => {
  if (!active) {
    if (desiredTrack === "challenge") {
      desiredTrack = "none";
      trackPlayRequestId += 1;
    }
    pauseAudioElement(challengeAudio, true);
    return;
  }

  cancelMenuFadeOut();

  const shouldRestart = Boolean(options?.restart);
  desiredTrack = "challenge";
  pauseAudioElement(menuAudio, false);
  restoreMenuVolume();
  if (menuAudio && !soundEnabled) {
    menuAudio.muted = true;
  }
  pauseAudioElement(victoryAudio, true);

  if (shouldRestart && challengeAudio) {
    pauseAudioElement(challengeAudio, true);
  }

  if (!hasUserInteracted) {
    attachFirstInteractionListeners();
    return;
  }

  if (soundEnabled) {
    startDesiredBackgroundTrack({ restart: shouldRestart });
  }
};

export const stopVictorySound = (): void => {
  pauseAudioElement(victoryAudio, true);
};

export const resetVictorySoundGuard = (): void => {
  lastVictoryKey = null;
  lastVictoryTimestamp = 0;
};

export const playVictorySound = (resultKey?: string): boolean => {
  if (!soundEnabled) return false;

  const now = Date.now();
  if (resultKey && resultKey === lastVictoryKey) {
    return false;
  }
  if (!resultKey && now - lastVictoryTimestamp < VICTORY_MIN_INTERVAL_MS) {
    return false;
  }

  const audio = getVictoryAudio();
  if (!audio) return false;

  lastVictoryKey = resultKey ?? null;
  lastVictoryTimestamp = now;

  // Enforce strict exclusivity: stop any looping BGM before playing victory jingle
  cancelMenuFadeOut();
  trackPlayRequestId += 1;
  pauseAudioElement(menuAudio, false);
  restoreMenuVolume();
  pauseAudioElement(challengeAudio, true);

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.loop = false;
    audio.volume = VICTORY_VOLUME;
    audio.muted = false;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        console.warn("Victory audio playback blocked or failed:", err);
      });
    }
    return true;
  } catch (error) {
    console.warn("Error playing victory sound:", error);
    return false;
  }
};

export const isSoundEnabled = (): boolean => soundEnabled;

export const setSoundEnabled = (enabled: boolean): void => {
  // Update sound preference immediately so the mascot begins settling right away
  soundEnabled = enabled;
  cancelMenuFadeOut();

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }

  if (!enabled) {
    trackPlayRequestId += 1;

    // Immediate mute/pause for non-menu tracks
    if (challengeAudio) {
      challengeAudio.muted = true;
      // Preserve position so unmuting mid-match resumes seamlessly
      pauseAudioElement(challengeAudio, false);
    }
    if (victoryAudio) {
      victoryAudio.muted = true;
      pauseAudioElement(victoryAudio, true);
    }

    // Menu track: smooth 800 ms fade-out (1 - t*t*(3 - 2*t)) when actively playing on menu
    if (menuAudio) {
      const audio = menuAudio;
      const shouldFadeMenu =
        desiredTrack === "menu" &&
        !audio.paused &&
        !audio.muted &&
        audio.volume > 0;

      if (shouldFadeMenu && typeof requestAnimationFrame === "function") {
        const startVolume = audio.volume;
        const probeVolume = Math.max(0, startVolume - 0.01);
        let softwareVolumeSupported = true;

        try {
          audio.volume = probeVolume;
          if (Math.abs(audio.volume - probeVolume) > 0.005) {
            softwareVolumeSupported = false;
          } else {
            audio.volume = startVolume;
          }
        } catch {
          softwareVolumeSupported = false;
        }

        if (!softwareVolumeSupported) {
          audio.muted = true;
          pauseAudioElement(audio, false);
          restoreMenuVolume();
        } else {
          const token = ++menuFadeToken;
          const startMs =
            typeof performance !== "undefined" ? performance.now() : Date.now();

          const stepMenuFade = () => {
            if (
              token !== menuFadeToken ||
              soundEnabled ||
              desiredTrack !== "menu" ||
              audio !== menuAudio
            ) {
              return;
            }

            const nowMs =
              typeof performance !== "undefined" ? performance.now() : Date.now();
            const t = Math.max(0, Math.min(1, (nowMs - startMs) / MENU_FADE_OUT_MS));
            const curve = 1 - t * t * (3 - 2 * t);
            const nextVolume = Math.max(0, Math.min(1, startVolume * curve));

            try {
              audio.volume = nextVolume;
            } catch {
              menuFadeRafId = null;
              audio.muted = true;
              pauseAudioElement(audio, false);
              restoreMenuVolume();
              return;
            }

            if (t >= 1) {
              menuFadeRafId = null;
              audio.muted = true;
              pauseAudioElement(audio, false);
              restoreMenuVolume();
              return;
            }

            menuFadeRafId = requestAnimationFrame(stepMenuFade);
          };

          menuFadeRafId = requestAnimationFrame(stepMenuFade);
        }
      } else {
        audio.muted = true;
        pauseAudioElement(audio, false);
        restoreMenuVolume();
      }
    }
  } else {
    // Toggling sound on is a direct user interaction
    hasUserInteracted = true;
    removeFirstInteractionListeners();

    if (menuAudio) {
      menuAudio.muted = false;
      restoreMenuVolume();
    }
    if (challengeAudio) {
      challengeAudio.muted = false;
    }
    if (victoryAudio) {
      victoryAudio.muted = false;
    }
    if (desiredTrack !== "none") {
      startDesiredBackgroundTrack();
    }
  }

  notifySoundListeners();
};

export const toggleSound = (): boolean => {
  const next = !soundEnabled;
  setSoundEnabled(next);
  return next;
};

export const subscribeSoundEnabled = (listener: SoundListener): (() => void) => {
  soundListeners.add(listener);
  return () => {
    soundListeners.delete(listener);
  };
};

export const playSound = (type: "happy" | "sad"): void => {
  if (!soundEnabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  // Try to resume if suspended
  if (ctx.state === "suspended") {
    ctx.resume().catch((err) => {
      console.warn("AudioContext resume failed:", err);
    });
  }

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === "happy") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start();
      osc.stop(now + 0.1);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.2);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.2);
      osc.start();
      osc.stop(now + 0.2);
    }

    // Clean up nodes when the sound finishes playing to avoid leaks
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  } catch (error) {
    console.warn("Error playing sound:", error);
  }
};

export const __getAudioControllerState = () => ({
  soundEnabled,
  desiredTrack,
  hasUserInteracted,
  hasMenuAudioInstance: menuAudio !== null,
  hasChallengeAudioInstance: challengeAudio !== null,
  hasVictoryAudioInstance: victoryAudio !== null,
  menuPaused: menuAudio ? menuAudio.paused : true,
  menuLoop: menuAudio ? menuAudio.loop : false,
  menuSrc: menuAudio ? menuAudio.src : null,
  challengePaused: challengeAudio ? challengeAudio.paused : true,
  challengeLoop: challengeAudio ? challengeAudio.loop : false,
  challengeSrc: challengeAudio ? challengeAudio.src : null,
  challengeCurrentTime: challengeAudio ? challengeAudio.currentTime : 0,
  victoryPaused: victoryAudio ? victoryAudio.paused : true,
  victorySrc: victoryAudio ? victoryAudio.src : null,
  lastVictoryKey,
});