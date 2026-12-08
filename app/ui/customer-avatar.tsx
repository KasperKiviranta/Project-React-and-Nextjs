export function CustomerAvatar({
  name,
  color,
  size = 28,
}: {
  name: string;
  color: string;
  size?: number;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const backgroundColor = color.startsWith('#') ? color : '#2563eb';

  return (
    <div
      style={{ width: size, height: size, backgroundColor }}
      className="flex shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
      aria-hidden="true"
    >
      {initials || '?'}
    </div>
  );
}
