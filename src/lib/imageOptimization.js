/**
 * Image optimization utilities for responsive, performant images.
 * Generates srcset strings, computes appropriate sizes, and provides
 * helper props for Next.js <Image> or native <img> elements.
 */

export const IMAGE_BREAKPOINTS = [320, 480, 640, 768, 1024, 1280, 1536];
export const DEFAULT_QUALITY = 80; // for WebP/JPEG compression

/**
 * Generate a srcset string for a base image URL.
 * @param {string} baseUrl - URL pattern that accepts width query param, e.g. '/images/product.jpg'
 * @param {number[]} widths - array of widths to include in srcset
 * @param {string} [format='webp'] - image format for srcset entries (webp, jpeg, etc.)
 * @returns {string} srcset string suitable for <img srcset> or <picture> source
 */
export const generateSrcSet = (baseUrl, widths = IMAGE_BREAKPOINTS, format = 'webp') => {
  return widths
    .map(width => {
      // Assume we have an image service that can resize via ?w= width & q= quality & f=format
      // Adjust as per your actual image service (Cloudinary, Imgix, etc.)
      const url = `${baseUrl}?w=${width}&q=${DEFAULT_QUALITY}&f=${format}`;
      return `${url} ${width}w`;
    })
    .join(', ');
};

/**
 * Generate a <picture> element with WebP and fallback sources.
 * @param {Object} opts
 *   {string} src - base URL of the image
 *   {string} alt - alt text
 *   {number[]} widths - widths for srcset
 *   {Object} [sizes] - optional media-condition based sizes (e.g. { '(max-width: 640px): 100vw', '(max-width: 1024px): 50vw' })
 *   {boolean} [priority] - if true, adds loading="eager"
 * @returns {JSX.Element} picture element
 */
export const ResponsivePicture = ({
  src,
  alt,
  widths = IMAGE_BREAKPOINTS,
  sizes = null,
  priority = false,
}) => {
  const webpSrcSet = generateSrcSet(src, widths, 'webp');
  const jpegSrcSet = generateSrcSet(src, widths, 'jpeg');

  // Default sizes if none provided: 100vw (full width)
  const finalSizes = sizes ?? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

  return (
    <picture>
      <source
        type="image/webp"
        srcSet={webpSrcSet}
        sizes={finalSizes}
      />
      <source
        type="image/jpeg"
        srcSet={jpegSrcSet}
        sizes={finalSizes}
      />
      <img
        src={`${src}?w=${widths[widths.length - 1]}&q=${DEFAULT_QUALITY}&f=jpeg`}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="rounded-lg"
      />
    </picture>
  );
};

/**
 * Helper to get Next.js Image props with responsive widths.
 * @param {Object} opts
 *   {string} src - static import or string URL
 *   {string} alt
 *   {number|undefined} width - intrinsic width (optional, for static import)
 *   {number|undefined} height - intrinsic height (optional)
 *   {boolean} [priority] - for above-the-fold images
 *   {string} [placeholder] - 'blur' or empty
 * @returns {Object} props for <Image>
 */
export const getNextImageProps = ({ src, alt, width, height, priority = false, placeholder = '' }) => ({
  src,
  alt,
  width,
  height,
  priority,
  placeholder,
  loading: priority ? 'eager' : 'lazy',
  // Next.js automatically generates srcset for static imports when width/height provided
});

/**
 * Lazy-load observer hook (if you need custom lazy-loading beyond native loading="lazy").
 * Can be used in a component to observe intersection and set src.
 */
export const useLazyLoad = (ref, onLoad) => {
  // Implementation left as stub; can use IntersectionObserver API.
  // For brevity, we rely on native loading attribute.
};

/**
 * Compute appropriate image width based on container width and DPR.
 * @param {number} containerWidth - width of the container in px
 * @param {number} [dpr=window.devicePixelRatio || 1] - device pixel ratio
 * @returns {number} recommended image width
 */
export const computeImgWidth = (containerWidth, dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1) => {
  return Math.ceil(containerWidth * dpr);
};

export default {
  generateSrcSet,
  ResponsivePicture,
  getNextImageProps,
  useLazyLoad,
  computeImgWidth,
  IMAGE_BREAKPOINTS,
  DEFAULT_QUALITY,
};