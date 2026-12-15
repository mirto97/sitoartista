export type ArtworkShape = 'rectangular' | 'round';

export type ArtworkStatus = 'available' | 'reserved' | 'sold';

export interface ArtworkDimensions {
  readonly width: number;
  readonly height: number;
}

export interface Artwork {
  readonly number: number;
  readonly title: string;
  readonly slug: string;
  readonly year: number | null;
  readonly technique: string | null;
  readonly dimensionsCm: ArtworkDimensions | null;
  readonly tags: readonly string[];
  readonly shape: ArtworkShape;

  readonly imageUrl: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly wallAvifSrcset: string;
  readonly wallWebpSrcset: string;

  readonly zoomImageUrl: string;
  readonly zoomWebpSrcset: string;
  readonly zoomImageWidth: number;
  readonly highQualityImageUrl: string | null;

  readonly thumbnailUrl: string | null;
  readonly alt: string;
  readonly temporaryPhoto: boolean;

  readonly forSale: boolean;
  readonly priceEur: number | null;
  readonly priceVisible: boolean;
  readonly status: ArtworkStatus;
  readonly soldAt: string | null;
  readonly onOffer: boolean;

  readonly publishedAt: string;
  readonly storyMarkdown: string;
}