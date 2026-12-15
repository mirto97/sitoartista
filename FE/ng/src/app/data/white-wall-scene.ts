import { WhiteWallConfig } from '../lib/white-wall-config';

export const WHITE_WALL_SCENE: WhiteWallConfig = {
  orientations: {
    horizontal: {
      image: {
        file: 'A-0.4-01-parete-bianca.png',
        width: 5504,
        height: 3072,
      },
      focus: [50, 50],
      band: {
        beamBottom: 0.0703,
        skirtingTop: 0.9222,
      },
      eyeLine: 0.42,
      fill: {
        h: 0.52,
        w: 0.72,
      },
    },

    vertical: {
      image: {
        file: 'A-0.4-01-parete-bianca-verticale.png',
        width: 3072,
        height: 5504,
      },
      focus: [50, 50],
      band: {
        beamBottom: 0.1421,
        skirtingTop: 0.8477,
      },
      eyeLine: 0.42,
      fill: {
        h: 0.52,
        w: 0.72,
      },
    },
  },

  eyeHeightCm: 155,

  spacing: {
    marginPx: 32,
  },

  input: {
    swipePx: 40,
    wheelStep: 30,
  },

  walk: {
    durationMs: 3000,
    easing: 'easeInOutSine',
    crossfadeStart: 0.4,
    crossfadeEnd: 0.85,
    reducedMotionMs: 400,
  },

  zoom: {
    durationMs: 1800,
    easing: 'easeInOutSine',
    reducedMotionMs: 250,
    uiFadeMs: 250,
    minimumOffered: 1.5,
    maxDpr: 2,
    fitMargin: {
      w: 0.96,
      h: 0.92,
    },
  },

  animals: {
    enabled: true,
    startDelayMs: 2500,
    gapMs: {
      min: 5000,
      max: 12000,
    },
    durationMs: {
      min: 25000,
      max: 50000,
    },
    weights: {
      butterflies: 2,
      geckos: 3,
      none: 2,
    },
    reducedMotion: {
      appearDelayMs: 1200,
      fadeMs: 300,
    },
  },

  geckos: {
    keepOut: {
      marginPx: 12,
    },
    labelMarginCm: 6,
  },

  butterflyPassage: {
    count: {
      min: 1,
      max: 2,
    },
    sizePx: {
      horizontal: 40,
      vertical: 26,
    },
    speedPxS: {
      min: 90,
      max: 160,
    },
    heightShare: [0.1, 0.85],
    waveAmpPx: 18,
    waveHz: 0.35,
    staggerMs: {
      min: 600,
      max: 1800,
    },
    walkFollow: 0.6,
    keepOutMarginPx: 16,
    fadeOutMs: 250,
    fadeInMs: 400,
  },
};