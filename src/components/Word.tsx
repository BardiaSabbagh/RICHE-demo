/**
 * کلمه‌ی قابل کلیک: خاکستری، با هاور سفید و کمی ضخیم.
 * جای حالت ضخیم از قبل رزرو می‌شود تا کلمه‌های کناری تکان نخورند.
 */
export function Word({ children }: { children: string }) {
  return (
    <span className="word" data-t={children}>
      {children}
    </span>
  );
}
