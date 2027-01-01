// Track contains two copies; existing keyframes translate by half its width.
export function announcementDuration(trackWidth, pixelsPerSecond) {
  if (!Number.isFinite(trackWidth) || trackWidth <= 0 || !Number.isFinite(pixelsPerSecond) || pixelsPerSecond <= 0) return null;
  return trackWidth / 2 / pixelsPerSecond;
}
