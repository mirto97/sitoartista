import type { PreferencesStorage } from '../../lib/artwork-preferences';
import {
  shouldShowZoomHint,
  ZOOM_HINT_DELAY_MS,
  ZOOM_HINT_DURATION_MS,
} from '../../lib/white-wall-geometry';

const HINT_KEY = 'casa-di-ilaria.muro-aiuto';

// Posiziona il suggerimento sotto la didascalia o sopra il quadro.
function placeHint(
  scene: HTMLElement,
  card: HTMLElement,
): boolean {
  const item = scene.querySelector('.wall__item--current');
  const label = item?.querySelector('.wall__label');
  const artwork = item?.querySelector('.wall__artwork');

  if (!label || !artwork) return false;

  const title = scene.querySelector('.wall__title');
  const status = scene.querySelector('.wall__status');

  const gap = 12;
  const bounds = scene.getBoundingClientRect();

  const bottom = status?.getBoundingClientRect().top ?? bounds.bottom;
  const top = title?.getBoundingClientRect().bottom ?? bounds.top;

  const below = label.getBoundingClientRect().bottom + gap;

  const above =
    artwork.getBoundingClientRect().top - gap - card.offsetHeight;

  const y = below + card.offsetHeight <= bottom - 4
    ? below
    : above;

  if (y < top + 4) return false;

  card.style.top = `${Math.round(y - bounds.top)}px`;

  return true;
}

export function bindZoomHint(
  scene: HTMLElement,
  storage: PreferencesStorage | null,
  canShow: () => boolean,
) {
  const doc = scene.ownerDocument;
  const win = doc.defaultView!;

  const card = scene.querySelector<HTMLElement>('.wall__hint')!;

  const abort = new win.AbortController();
  const { signal } = abort;

  let elapsed = 0;
  let since: number | null = null;
  let timer = 0;
  let closeTimer = 0;
  let shown = false;
  let zoomed = false;

  function seen(): boolean {
    try {
      return storage?.getItem(HINT_KEY) === '1';
    } catch {
      return false;
    }
  }

  function remember(): void {
    try {
      storage?.setItem(HINT_KEY, '1');
    } catch {
      // Lo stato resta valido per questa visita.
    }
  }

  function hide(): void {
    win.clearTimeout(closeTimer);
    card.hidden = true;
  }

  // Conserva il tempo già trascorso sul quadro.
  function pause(): void {
    win.clearTimeout(timer);

    if (since !== null) {
      elapsed += performance.now() - since;
    }

    since = null;
  }

  function sync(): void {
    const visible =
      !doc.hidden && !doc.querySelector('dialog[open]');

    const offered = canShow();

    if (!visible || !offered || zoomed) {
      pause();
      hide();
      return;
    }

    if (shown || seen() || since !== null) return;

    if (
      shouldShowZoomHint({
        seen: false,
        alreadyZoomed: zoomed,
        offered,
        visible,
        idleMs: elapsed,
      })
    ) {
      card.hidden = false;

      if (!placeHint(scene, card)) {
        hide();
        return;
      }

      shown = true;
      remember();

      closeTimer = win.setTimeout(
        hide,
        ZOOM_HINT_DURATION_MS,
      );

      return;
    }

    since = performance.now();

    timer = win.setTimeout(
      () => {
        pause();
        sync();
      },
      Math.ceil(ZOOM_HINT_DELAY_MS - elapsed),
    );
  }

  // Riavvia il conteggio dopo uno spostamento o un ridimensionamento.
  function restart(): void {
    pause();
    hide();

    elapsed = 0;

    sync();
  }

  // Lo zoom manuale rende superfluo il suggerimento.
  function onZoom(): void {
    if (zoomed) return;

    zoomed = true;

    pause();
    hide();

    if (!shown) remember();
  }

  card.querySelector('button')!.addEventListener(
    'click',
    hide,
    { signal },
  );

  doc.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && !card.hidden) {
        hide();
      }
    },
    { signal },
  );

  doc.addEventListener(
    'visibilitychange',
    sync,
    { signal },
  );

  // Sospende il suggerimento mentre un dialogo è aperto.
  const observer = new win.MutationObserver(sync);

  observer.observe(doc.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });

  function destroy(): void {
    abort.abort();
    observer.disconnect();

    pause();
    hide();
  }

  return { restart, onZoom, destroy };
}