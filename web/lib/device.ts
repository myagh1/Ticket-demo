/** Browser only: true on phones and tablets. */
export function isMobileBrowser(): boolean {
  const { userAgent, maxTouchPoints } = navigator;
  return (
    /Android|iPhone|iPad|iPod/i.test(userAgent) ||
    // iPadOS identifies itself as a Mac.
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
  );
}
