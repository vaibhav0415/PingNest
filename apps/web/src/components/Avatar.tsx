import type { Profile } from '@chat/shared';

const TINTS = ['#ffe14d', '#b9c0ff', '#ffb3c7', '#c9ef7a', '#d7b8ff', '#9fdcff'];

/** Initials on a colour that stays the same for each user. */
export function Avatar({ user, online }: { user: Profile; online?: boolean }) {
  const hash = [...user.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const initials = user.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0])
    .join('')
    .toUpperCase();

  return (
    <span className="relative shrink-0" aria-hidden>
      <span
        className="flex size-10 items-center justify-center rounded-md font-display font-bold text-[#16161f]"
        style={{ background: TINTS[hash % TINTS.length] }}
      >
        {initials}
      </span>
      {online && (
        <span className="absolute -right-1 -bottom-1 size-3 rounded-full border-2 border-card bg-live" />
      )}
    </span>
  );
}
