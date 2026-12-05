import { isCloudinaryUrl, getCloudinaryUrl, buildCloudinarySrcSet } from "../lib/cloudinary.js";

/**
 * ResponsiveImage - serves optimized remote image variants via automatic format
 * negotiation (auto=format / f_auto) with intrinsic dimensions.
 */
export default function ResponsiveImage({
  src,
  alt,
  cloudinary = false,
  crop = "limit",
  gravity,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  widths = [400, 600, 800, 1200, 1600],
  srcSet,
  width,
  height,
  loading = "lazy",
  fetchpriority,
  fetchPriority,
  className = "",
  style,
}) {
  const safeWidths = [...new Set(widths)]
    .filter((value) => Number.isFinite(value) && value > 0)
    .sort((a, b) => a - b);

  const isCloudinary = cloudinary || isCloudinaryUrl(src);
  const isUnsplash = typeof src === "string" && /^https:\/\/images\.unsplash\.com\//.test(src);
  const intrinsicStyle =
    width && height ? { aspectRatio: `${width} / ${height}`, ...style } : style;

  if (isCloudinary && src) {
    const fallback = getCloudinaryUrl(src, {
      width: safeWidths[safeWidths.length - 1] || 1200,
      crop,
      gravity,
    });
    const defaultSrcSet = buildCloudinarySrcSet(src, safeWidths, {
      crop,
      gravity,
    });

    return (
      <img
        src={fallback}
        srcSet={defaultSrcSet}
        sizes={sizes}
        alt={alt || ""}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority ?? fetchpriority}
        className={className}
        style={intrinsicStyle}
      />
    );
  }

  const base = typeof src === "string" ? src.split("?")[0] : src;
  const fallback = isUnsplash
    ? `${base}?auto=format&fit=crop&q=70&w=${safeWidths[safeWidths.length - 1] || 1200}`
    : src;
  const responsiveSources = isUnsplash
    ? safeWidths.map((w) => `${base}?auto=format&fit=crop&q=70&w=${w} ${w}w`).join(", ")
    : srcSet;

  return (
    <img
      src={fallback}
      srcSet={responsiveSources}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority ?? fetchpriority}
      className={className}
      style={intrinsicStyle}
    />
  );
}
