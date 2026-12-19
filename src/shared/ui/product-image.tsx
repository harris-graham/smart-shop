type ProductImageProps = { file: string | null; alt: string; className?: string };

/** Product picture served by /api/images/[file]; a neutral placeholder when there is none. */
export function ProductImage({ file, alt, className = "h-32 w-full" }: ProductImageProps) {
  if (!file) {
    return <div role="img" aria-label={alt} className={`${className} rounded bg-slate-200`} />;
  }
  return (
    // biome-ignore lint/performance/noImgElement: images sit behind an authenticated route, which next/image's optimizer cannot fetch.
    <img src={`/api/images/${file}`} alt={alt} className={`${className} rounded object-contain`} />
  );
}
