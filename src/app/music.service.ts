import { DOCUMENT } from '@angular/common';
import { inject, Injectable, OnDestroy, signal } from '@angular/core';

const AUDIO_SOURCE = '/music/ambient.mp3';
const TARGET_VOLUME = 0.35;
const FADE_STEP = 0.05;
const FADE_INTERVAL = 40;
const GESTURE_EVENTS = ['pointerdown', 'touchstart', 'keydown'] as const;

/**
 * Reproduce la música ambiental de la invitación en bucle.
 *
 * Intenta el autoplay con sonido al abrir la página. Si el navegador lo
 * bloquea (política habitual en Safari/Chrome), reproduce silenciada y
 * activa el sonido al primer gesto del usuario, respetando las políticas
 * de autoplay sin perder la experiencia de "música al abrir".
 */
@Injectable({ providedIn: 'root' })
export class MusicService implements OnDestroy {
  readonly playing = signal(false);
  readonly muted = signal(false);
  readonly awaitingGesture = signal(false);

  private readonly document = inject(DOCUMENT);
  private readonly audio = new Audio(AUDIO_SOURCE);

  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private removeGestureListener: (() => void) | null = null;

  constructor() {
    this.audio.loop = true;
    this.audio.preload = 'none';
    this.audio.volume = 0;

    this.audio.addEventListener('play', () => this.playing.set(true));
    this.audio.addEventListener('pause', () => this.playing.set(false));

    void this.startAutoplay();
  }

  ngOnDestroy(): void {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.removeGestureListener?.();
  }

  toggle(): void {
    if (this.muted()) {
      void this.unmute();
      return;
    }

    if (this.playing()) {
      this.pause();
    } else {
      void this.play();
    }
  }

  private async startAutoplay(): Promise<void> {
    // 1) Intento con sonido (funciona si el usuario ya interactuó con el sitio).
    try {
      await this.audio.play();
      this.muted.set(false);
      this.fadeTo(TARGET_VOLUME);
      return;
    } catch {
      // Autoplay con sonido bloqueado: seguimos con el plan B.
    }

    // 2) Autoplay silenciado (permitido por los navegadores).
    try {
      this.audio.muted = true;
      this.muted.set(true);
      this.audio.volume = 0;
      await this.audio.play();
      this.listenForFirstGesture(false);
      this.awaitingGesture.set(true);
    } catch {
      // Ni siquiera el autoplay silenciado: esperar al primer gesto.
      this.audio.muted = false;
      this.muted.set(false);
      this.listenForFirstGesture(true);
      this.awaitingGesture.set(true);
    }
  }

  private listenForFirstGesture(needsPlay: boolean): void {
    const handler = (event: Event) => {
      // El botón de música gestiona su propio gesto (toggle).
      const target = event.target as Element | null;
      if (target?.closest('[data-music-toggle]')) {
        return;
      }

      void this.unmute(needsPlay);
    };

    GESTURE_EVENTS.forEach((eventName) => {
      this.document.addEventListener(eventName, handler, true);
    });

    this.removeGestureListener = () => {
      GESTURE_EVENTS.forEach((eventName) => {
        this.document.removeEventListener(eventName, handler, true);
      });
      this.removeGestureListener = null;
    };
  }

  private async unmute(needsPlay = false): Promise<void> {
    this.removeGestureListener?.();
    this.awaitingGesture.set(false);

    if (needsPlay) {
      try {
        await this.audio.play();
      } catch {
        return;
      }
    }

    this.audio.muted = false;
    this.muted.set(false);
    this.fadeTo(TARGET_VOLUME);
  }

  private async play(): Promise<void> {
    try {
      this.awaitingGesture.set(false);
      this.audio.muted = false;
      await this.audio.play();
      this.muted.set(false);
      this.fadeTo(TARGET_VOLUME);
    } catch {
      this.playing.set(false);
    }
  }

  private pause(): void {
    this.removeGestureListener?.();
    this.awaitingGesture.set(false);
    this.fadeTo(0, () => this.audio.pause());
  }

  private fadeTo(target: number, onComplete?: () => void): void {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
    }

    this.fadeTimer = setInterval(() => {
      const current = this.audio.volume;
      const next =
        current < target
          ? Math.min(target, current + FADE_STEP)
          : Math.max(target, current - FADE_STEP);

      this.audio.volume = next;

      if (next === target) {
        if (this.fadeTimer) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        onComplete?.();
      }
    }, FADE_INTERVAL);
  }
}
