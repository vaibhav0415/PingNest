import type { Profile } from '@chat/shared';
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { Brand, ErrorText, inputClass, LinkButton } from '../../components/ui';

interface Props {
  profile: Profile;
  users: Profile[] | undefined;
  error?: string;
  connected: boolean;
  selectedId?: string;
  onlineIds: string[];
  typingIds: string[];
  unread: Record<string, number>;
  onSelect: (id: string) => void;
  onEditProfile: () => void;
  onLogout: () => void;
}

export function Sidebar(props: Props) {
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const matches = props.users?.filter(
    (user) => user.fullName.toLowerCase().includes(term) || user.username.includes(term),
  );

  return (
    <aside
      className={`w-full min-w-0 flex-col border-line bg-card md:flex md:w-80 md:border-r ${props.selectedId ? 'hidden' : 'flex'}`}
    >
      <header className="space-y-3 border-b border-line p-4">
        <Brand />
        <input
          type="search"
          className={inputClass}
          placeholder="Find people"
          aria-label="Find people"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {!props.connected && <p className="text-xs text-muted">Connecting...</p>}
        <ErrorText>{props.error}</ErrorText>
      </header>

      <ul className="flex-1 overflow-y-auto">
        {matches?.map((user) => {
          const count = props.unread[user.id];
          return (
            <li key={user.id}>
              <button
                className={`flex w-full items-center gap-3 border-l-4 px-3 py-3 text-left hover:bg-paper ${user.id === props.selectedId ? 'border-accent bg-paper' : 'border-transparent'}`}
                onClick={() => props.onSelect(user.id)}
              >
                <Avatar user={user} online={props.onlineIds.includes(user.id)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{user.fullName}</span>
                  <span className="block truncate text-sm text-muted">
                    {props.typingIds.includes(user.id) ? 'typing...' : `@${user.username}`}
                  </span>
                </span>
                {count && (
                  <span className="rounded-full bg-mark px-2 text-sm font-bold text-[#16161f]">
                    {count}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
        {matches?.length === 0 && (
          <li className="p-4 text-muted">
            {term ? 'Nobody by that name.' : 'No other users yet.'}
          </li>
        )}
      </ul>

      <footer className="flex items-center justify-between gap-2 border-t border-line p-3">
        <Avatar user={props.profile} />
        <span className="min-w-0 flex-1 truncate text-sm">@{props.profile.username}</span>
        <LinkButton onClick={props.onEditProfile}>Edit</LinkButton>
        <LinkButton onClick={props.onLogout}>Log out</LinkButton>
      </footer>
    </aside>
  );
}
