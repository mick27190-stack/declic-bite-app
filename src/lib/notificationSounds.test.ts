import { describe, it, expect, vi, beforeEach } from 'vitest';

// La sonnerie doit s'arrêter net à la fermeture de l'application.
describe('stopAlarmSound', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('met en pause et libère le son en cours', async () => {
    const pause = vi.fn();
    const load = vi.fn();
    const play = vi.fn(() => Promise.resolve());
    const proto = window.HTMLMediaElement.prototype as any;
    proto.pause = pause;
    proto.load = load;
    proto.play = play;

    const { tryPlayCustomSound, stopAlarmSound } = await import('./notificationSounds');
    await tryPlayCustomSound('https://example.com/sonnerie.mp3', 80);
    expect(play).toHaveBeenCalledTimes(1);
    pause.mockClear();

    stopAlarmSound();
    expect(pause).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('ne plante pas quand aucun son n\'a encore été joué', async () => {
    const { stopAlarmSound } = await import('./notificationSounds');
    expect(() => stopAlarmSound()).not.toThrow();
  });
});
