import { LIMITS } from '@chat/shared';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { inputClass } from '../../components/ui';

interface Props {
  sending: boolean;
  /** Resolves when the message is saved; the draft comes back if it rejects. */
  onSend: (body: string) => Promise<unknown>;
  onTyping: () => void;
}

export function Composer({ sending, onSend, onTyping }: Props) {
  const [draft, setDraft] = useState('');

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const sent = draft;
    if (!sent.trim() || sending) return;
    setDraft('');
    try {
      await onSend(sent);
    } catch {
      // The caller shows the error; give the text back.
      setDraft((current) => (current ? `${sent}\n${current}` : sent));
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  }

  return (
    <form onSubmit={submit} className="flex items-end gap-2">
      <textarea
        className={`${inputClass} field-sizing-content max-h-32 min-w-0 flex-1 resize-none`}
        rows={1}
        placeholder="Write something..."
        aria-label="Message"
        maxLength={LIMITS.MESSAGE_MAX_LENGTH}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          onTyping();
        }}
        onKeyDown={onKeyDown}
      />
      <button
        className="rounded-md bg-accent px-4 py-2 font-semibold text-accent-ink disabled:opacity-50"
        disabled={!draft.trim() || sending}
      >
        Send
      </button>
    </form>
  );
}
