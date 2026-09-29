import { getImageSrc } from '../data/images';
import type { StoryImage } from '../data/images';
import Image from 'next/image';
import assets from '../data/assets.json';

type Props = {
  image: StoryImage;
  caption?: string;
  variant?: 'hero' | 'scene' | 'inline' | 'card' | 'closing';
};

export default function StoryFigure({ image, caption, variant = 'scene' }: Props) {
  const src = getImageSrc(image);
  const asset = assets.find(asset => asset.path === src);
  return (
    <figure className={`story-figure ${variant}`}>
      <Image src={src} alt={image.alt} width={asset?.width ?? 1024} height={asset?.height ?? 1024} priority={variant === 'hero'} sizes="(max-width: 820px) 100vw, 60vw" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
