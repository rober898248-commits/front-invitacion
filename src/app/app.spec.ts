import { TestBed } from '@angular/core/testing';
import { afterAll, beforeAll, vi } from 'vitest';
import { App } from './app';

describe('App', () => {
  beforeAll(() => {
    // jsdom no implementa la reproducción de audio: simulamos autoplay bloqueado.
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new Error('Autoplay bloqueado en el entorno de pruebas'),
    );
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the invitation title and the couple names', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Celebrar el Amor');
    expect(compiled.textContent).toContain('Ivan & Alejandra');
  });

  it('should render the countdown with four units', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const labels = [...compiled.querySelectorAll('span')].map((el) => el.textContent?.trim());
    expect(labels).toEqual(expect.arrayContaining(['Días', 'Horas', 'Min', 'Seg']));
  });

  it('should keep only the location action', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = [...compiled.querySelectorAll('a')];

    expect(links.some((link) => link.textContent?.includes('Ver Ubicación'))).toBe(true);
    expect(compiled.textContent).not.toContain('Confirmar Asistencia');
    expect(compiled.textContent).not.toContain('Agendar');
  });
});
