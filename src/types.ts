/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Vector3D {
  [index: number]: number; // [x, y, z] values
}

export interface MeshFace {
  indices: number[];
  color: string;
}

export interface ThreeDModel {
  name: string;
  vertices: number[][]; // [ [x, y, z], ... ]
  faces: MeshFace[];
  message?: string;
}

// Mobile Screen generated layout content
export interface PhoneScreenBlock {
  type: "card" | "actions" | "list";
  title?: string;
  subtitle?: string;
  badgeText?: string;
  buttonText?: string;
  emoji?: string;
  items?: Array<{
    label?: string;
    iconName?: string;
    title?: string;
    subtitle?: string;
    value?: string;
    badgeText?: string;
  }>;
}

export interface PhoneScreenData {
  title: string;
  theme: {
    backgroundColor: string;
    accentColor: string;
    textColor: string;
  };
  blocks: PhoneScreenBlock[];
  tabs: string[];
}

// Whiteboard Element types
export type BoardElementType = "image" | "phone" | "3d" | "text" | "sticker";

export interface CropState {
  enabled: boolean;
  x: number; // percentage crop left ratio (0..1)
  y: number; // percentage crop top ratio (0..1)
  width: number; // crop width ratio (0..1)
  height: number; // crop height ratio (0..1)
}

export interface BackgroundRemovalState {
  isRemoved: boolean;
  chromaColor: string | null; // transparent background color key
  chromaTolerance: number; // slider threshold (0..200)
  smartTransparentScan: boolean; // scanning animation triggered flag
}

export interface BoardElement {
  id: string;
  type: BoardElementType;
  x: number; // left px alignment
  y: number; // top px alignment
  width: number;
  height: number;
  rotation: number; // degrees (0-360)
  zIndex: number;
  
  // Image Specifics
  imageUrl?: string;
  originalImageUrl?: string; // preserve to allow crop resetting
  crop?: CropState;
  bgRemoval?: BackgroundRemovalState;

  // Phone Mockup Specifics
  phoneModel?: "iPhone 15" | "Pixel 8" | "Cyberpunk" | "Retro GameBoy";
  phoneFrameColor?: string;
  phoneConceptDesc?: string;
  phoneScreenLayout?: PhoneScreenData;
  phoneScreenImage?: string;

  // 3D Object Specifics
  model3D?: ThreeDModel;
  modelPrompt?: string;
  animationMode?: "spin" | "float" | "pulse" | "wobble" | "none";
  isGenerating?: boolean;

  // Generic Text or Sticker specifics
  textContent?: string;
  textFontSize?: number;
  textColor?: string;
  stickerEmoji?: string;
}

export type CanvasBackgroundMode = "grid" | "dots" | "isometric" | "dark" | "checker" | "cream" | "trans";
