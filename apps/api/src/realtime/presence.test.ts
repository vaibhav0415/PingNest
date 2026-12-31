import { describe, expect, it } from 'vitest';
import { Presence } from './presence';

describe('Presence', () => {
  it('keeps a user online until the last tab disconnects', () => {
    const presence = new Presence();
    presence.add('u1', 'tab-1');
    presence.add('u1', 'tab-2');

    presence.remove('u1', 'tab-1');
    expect(presence.onlineUserIds()).toEqual(['u1']);

    presence.remove('u1', 'tab-2');
    expect(presence.onlineUserIds()).toEqual([]);
  });
});
