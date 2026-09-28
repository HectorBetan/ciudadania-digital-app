import { getImageSrc } from '../data/images';
import type { StoryImage } from '../data/images';

type Props = {
  image: StoryImage;
  caption?: string;
  variant?: 'hero' | 'scene' | 'inline' | 'card' | 'closing';
};

export default function StoryFigure({ image, caption, variant = 'scene' }: Props) {
  return (
    <figure className={`story-figure ${variant}`}>
      <img src={getImageSrc(image)} alt={image.alt} loading={variant === 'hero' ? 'eager' : 'lazy'} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
