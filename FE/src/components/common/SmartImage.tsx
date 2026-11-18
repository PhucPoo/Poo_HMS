import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import './SmartImage.css';

type SmartImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string | null;
};

// Hiển thị ảnh mặc định cho đến khi ảnh thật tải xong, sau đó chuyển mượt sang ảnh thật.
export default function SmartImage({ src, alt = '', className = '', onLoad, onError, ...rest }: SmartImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!src) {
      setStatus('error');
      return;
    }
    const image = imageRef.current;
    setStatus(image?.complete && image.naturalWidth > 0 ? 'loaded' : 'loading');
  }, [src]);

  if (!src || status === 'error') {
    return <span className={`${className} smart-image is-placeholder`} role="img" aria-label={alt} />;
  }

  return (
    <img
      {...rest}
      ref={imageRef}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`${className} smart-image ${status === 'loaded' ? 'is-loaded' : 'is-loading'}`}
      onLoad={(event) => {
        setStatus('loaded');
        onLoad?.(event);
      }}
      onError={(event) => {
        setStatus('error');
        onError?.(event);
      }}
    />
  );
}
