export type ViewId = 'full' | 'medium';
export type MaterialCategory = 'plastic' | 'wood' | 'aluminium';
export type MaterialOption = {
  id: string;
  name: string;
  type: 'color' | 'texture';
  value: string;
  thumbnail?: string;
  textureUrl?: string;
  detailTextureUrl?: string;
  textureMode?: 'original' | 'tint';
  grainColor?: string;
  category?: MaterialCategory;
  collection?: string;
  collectionName?: string;
  textureRotation?: 90;
  /** Original filename for tracing imported samples back to the supplied catalog. */
  sourceFile?: string;
};
export type HouseConfiguration = {
  houseId: string;
  windowMaterialId: string;
  portalMaterialId: string;
  doorMaterialId: string;
  facadeColorId: string;
  roofColorId: string;
  activeView: ViewId;
};
export type ViewConfiguration = { label: string; viewBox: [number, number, number, number] };
export type Opening = {
  id: string;
  kind: 'window' | 'portal' | 'door';
  x: number; y: number; width: number; height: number;
  leaves: number;
};
export type PhotoSurface = {
  id: string;
  /** Registered replacement photo used for this surface's light and relief. */
  source?: string;
  material: 'windows' | 'portal' | 'door' | 'facade' | 'roof';
  /** Outer silhouette followed by holes; SVG uses the evenodd rule. */
  path: string;
  /** Subtracted as a union; overlapping cutouts cannot accidentally reveal tinted pixels. */
  cutouts?: string[];
  /** Fine foreground detail over a light wall, keyed from the source photo.
   * Dark leaves stay untouched; gaps between them receive the facade material. */
  foregroundDetails?: { x: number; y: number; width: number; height: number; dark: number; light: number; preserveColor?: boolean }[];
  /** Source-image luminance representing an unshaded material surface. */
  referenceLight: number;
  /** Optional calibrated diffuse shading for very dark photographic profiles. */
  shadowLift?: number;
  highlightOpacity?: number;
  horizontalGrain?: string;
  /** Local smooth illumination for a plain plane with baked-in photographic blemishes. */
  smoothShading?: { path: string; from: [number, number]; to: [number, number]; shadow: [number, number] }[];
};
export type PhotoScene = {
  source: string;
  width: number;
  height: number;
  /** Outpainted surroundings in the original scene coordinate system. */
  backdrop?: { source: string; bounds: [number, number, number, number]; feather: number };
  /** Local photographic replacements, registered to the full scene coordinates.
   * Inserted before material layers, so surrounding frames can still be tinted. */
  imageInserts?: {
    id: string;
    source: string;
    path: string;
    /** Protect original architectural silhouettes inside a background insert. */
    cutouts?: string[];
    /** Move source pixels while keeping the destination clip in scene coordinates. */
    sourceOffset?: [number, number];
    /** Optional local saturation correction (0 = neutral), preserving luminance. */
    saturation?: number;
  }[];
  surfaces: PhotoSurface[];
};
export type HouseModel = {
  id: string;
  name: string;
  description: string;
  previewImage?: string;
  renderer: 'modern-gable' | 'photographic';
  photo?: PhotoScene;
  availableElements: { windows: boolean; entranceDoor: boolean; slidingPortal: boolean; facade: boolean; roof: boolean };
  views: Record<ViewId, ViewConfiguration>;
  frontOpenings: Opening[];
  sideOpenings: Opening[];
};
export type MaterialField = Exclude<keyof HouseConfiguration, 'houseId' | 'activeView'>;
