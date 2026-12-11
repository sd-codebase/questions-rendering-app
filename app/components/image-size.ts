"use client";

import { createContext, useContext } from "react";

// How large question images may be drawn. Normal tests keep the long-standing small size;
// previous-year papers use the full screen width (their diagrams are large, drawn at 1,600 px),
// and every image can still be tapped to open full size.
export interface ImageSize {
  maxWidth: number | string;
  maxHeight: number | string;
  cellHeight: number;
}

export const DEFAULT_IMAGE_SIZE: ImageSize = { maxWidth: 300, maxHeight: 200, cellHeight: 100 };
export const WIDE_IMAGE_SIZE: ImageSize = { maxWidth: "100%", maxHeight: 320, cellHeight: 120 };

export const ImageSizeContext = createContext<ImageSize>(DEFAULT_IMAGE_SIZE);
export const useImageSize = () => useContext(ImageSizeContext);
