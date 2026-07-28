import React, { useEffect, useState } from 'react';
import getImageUrl, { getFallbackPosterUrl, type ImageSize } from '@/utils/getImageUrl';

interface PosterImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** TMDB image path (e.g. `/abc.jpg`) — resolved via getImageUrl */
  path?: string | null | undefined;
  /** Pre-resolved full URL — use when parent already called getImageUrl */
  src?: string;
  size?: ImageSize;
  alt: string;
}

export const PosterImage: React.FC<PosterImageProps> = ({
  path,
  src,
  size = 'w500',
  alt,
  className,
  loading,
  ...props
}) => {
  const resolveSrc = () => src ?? getImageUrl(path, size);

  const [imgSrc, setImgSrc] = useState(resolveSrc);
  const [hasErrored, setHasErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setImgSrc(src ?? getImageUrl(path, size));
    setHasErrored(false);
    setLoaded(false);
  }, [path, src, size]);

  const handleError = () => {
    if (!hasErrored) {
      setHasErrored(true);
      setImgSrc(getFallbackPosterUrl(size));
      setLoaded(true);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={`${className || ''} transition-all duration-500 ease-premium ${loaded ? 'img-loaded' : 'img-loading'}`}
      loading={loading}
      onLoad={() => setLoaded(true)}
      onError={handleError}
      {...props}
    />
  );
};

export default PosterImage;
