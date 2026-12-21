import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { bindZoomHint } from './wall-zoom-hint';

describe('bindZoomHint', () => {
  const key = 'casa-di-ilaria.muro-aiuto';

  const storage = {
    getItem: vi.fn((): string | null => null),
    setItem: vi.fn(),
  };

  let scene: HTMLElement;
  let card: HTMLElement;
  let hint: ReturnType<typeof bindZoomHint>;
  let allowed: boolean;

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'performance'],
    });

    allowed = true;

    storage.getItem.mockReset();
    storage.setItem.mockReset();

    scene = document.createElement('section');

    scene.innerHTML = `
      <article class="wall__item--current">
        <div class="wall__artwork"></div>
        <div class="wall__label"></div>
      </article>

      <div class="wall__hint" hidden>
        <button></button>
      </div>

      <dialog></dialog>
    `;

    document.body.append(scene);

    scene.getBoundingClientRect = () =>
      new DOMRect(0, 0, 800, 600);

    card = scene.querySelector<HTMLElement>('.wall__hint')!;

    hint = bindZoomHint(scene, storage, () => allowed);

    hint.restart();
  });

  afterEach(() => {
    hint.destroy();
    scene.remove();

    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('compare dopo 7 secondi e si chiude dopo altri 8', () => {
    vi.advanceTimersByTime(6999);

    expect(card.hidden).toBe(true);

    vi.advanceTimersByTime(1);

    expect(card.hidden).toBe(false);
    expect(storage.setItem).toHaveBeenCalledWith(key, '1');

    vi.advanceTimersByTime(8000);

    expect(card.hidden).toBe(true);
  });

  it('sospende il conteggio mentre è aperto un dialogo', async () => {
    const dialog = scene.querySelector('dialog')!;

    vi.advanceTimersByTime(3000);

    dialog.open = true;

    await Promise.resolve();

    vi.advanceTimersByTime(10000);

    dialog.open = false;

    await Promise.resolve();

    vi.advanceTimersByTime(3999);

    expect(card.hidden).toBe(true);

    vi.advanceTimersByTime(1);

    expect(card.hidden).toBe(false);
  });

  it('riparte da zero sul quadro successivo', () => {
    vi.advanceTimersByTime(6000);

    allowed = false;
    hint.restart();

    vi.advanceTimersByTime(3000);

    expect(card.hidden).toBe(true);

    allowed = true;
    hint.restart();

    vi.advanceTimersByTime(6999);

    expect(card.hidden).toBe(true);

    vi.advanceTimersByTime(1);

    expect(card.hidden).toBe(false);
  });

  it('non compare dopo uno zoom manuale', () => {
    hint.onZoom();
    hint.restart();

    vi.advanceTimersByTime(7000);

    expect(card.hidden).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith(key, '1');
  });

  it('rispetta la preferenza salvata', () => {
    storage.getItem.mockReturnValue('1');

    vi.advanceTimersByTime(7000);

    expect(card.hidden).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('non ricompare nella stessa visita se lo storage fallisce', () => {
    storage.setItem.mockImplementation(() => {
      throw new Error('test');
    });

    vi.advanceTimersByTime(7000);

    expect(card.hidden).toBe(false);

    card.querySelector('button')!.click();

    expect(card.hidden).toBe(true);

    hint.restart();

    vi.advanceTimersByTime(7000);

    expect(card.hidden).toBe(true);
  });

  it('conta solo il tempo trascorso nella scheda visibile', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get');

    vi.advanceTimersByTime(2000);

    hidden.mockReturnValue(true);

    document.dispatchEvent(new Event('visibilitychange'));

    vi.advanceTimersByTime(20000);

    hidden.mockReturnValue(false);

    document.dispatchEvent(new Event('visibilitychange'));

    vi.advanceTimersByTime(4999);

    expect(card.hidden).toBe(true);

    vi.advanceTimersByTime(1);

    expect(card.hidden).toBe(false);
  });

  it('non registra il suggerimento se manca spazio', () => {
    scene.getBoundingClientRect = () =>
      new DOMRect(0, 0, 800, 10);

    vi.advanceTimersByTime(7000);

    expect(card.hidden).toBe(true);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('annulla il timer quando si lascia la pagina', () => {
    hint.destroy();

    vi.advanceTimersByTime(7000);

    expect(storage.setItem).not.toHaveBeenCalled();
  });
});