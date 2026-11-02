import variants from "./media.responsive.json";
export const responsiveMedia: Record<string, { width: number; height: number; srcSet: string; sizes: string; background: string }> = variants;
/** Backgrounds retain the composition; originals remain available unchanged. */
export const ovaBackdrop = (url: string) => responsiveMedia[url]?.background ?? url;
