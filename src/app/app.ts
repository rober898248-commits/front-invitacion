import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { MusicService } from './music.service';

interface CountdownUnit {
  label: string;
  value: string;
}

interface EventInfo {
  date: Date;
  timeLabel: string;
  venueName: string;
  dressCode: string;
  mapsUrl: string;
}

const EVENT: EventInfo = {
  // Domingo 20 de diciembre de 2026, 7:30 PM (hora local)
  date: new Date(2026, 11, 20, 19, 30, 0),
  timeLabel: '7:30 PM',
  venueName: 'Hotel Duble',
  dressCode: 'Formal',
  mapsUrl: 'https://maps.google.com/?q=Hotel+Duble',
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly music = inject(MusicService);
  protected readonly event = EVENT;

  protected readonly eventDateLabel = capitalize(
    new Intl.DateTimeFormat('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(EVENT.date),
  );

  private readonly now = signal(Date.now());

  protected readonly countdown = computed(() => {
    const distance = Math.max(0, EVENT.date.getTime() - this.now());
    const totalSeconds = Math.floor(distance / 1000);

    return {
      finished: distance <= 0,
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
  });

  protected readonly countdownUnits = computed<CountdownUnit[]>(() => {
    const value = this.countdown();

    return [
      { label: 'Días', value: pad(value.days) },
      { label: 'Horas', value: pad(value.hours) },
      { label: 'Min', value: pad(value.minutes) },
      { label: 'Seg', value: pad(value.seconds) },
    ];
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }
}
