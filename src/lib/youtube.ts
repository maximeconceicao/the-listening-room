/**
 * Address of the embedded player of a YouTube video, on the privacy-enhanced domain like the
 * track's video. It starts playing at once, at `start` seconds when given.
 */
export function autoplayEmbedUrl(videoId: string, start?: number): string {
  const params = new URLSearchParams({ autoplay: '1', rel: '0' });
  if (start) params.set('start', String(start));
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}
