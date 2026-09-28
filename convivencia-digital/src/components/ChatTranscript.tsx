import { useId } from 'react';
import { ChatMessage } from '../data/story';

type Props = {
  messages: ChatMessage[];
  title?: string;
};

export default function ChatTranscript({ messages, title = 'Conversación del grupo' }: Props) {
  const titleId = useId();

  return (
    <section className="chat-shell" aria-labelledby={titleId}>
      <div className="chat-header">
        <span id={titleId}>{title}</span>
        <span>Chat escolar</span>
      </div>
      <div className="chat-messages">
        {messages.map((message) => (
          <article className={`chat-message ${message.variant ?? 'peer'}`} key={message.id}>
            <div className="chat-meta">
              <strong>{message.speaker}</strong>
              {message.meta && <span>{message.meta}</span>}
            </div>
            <p>{message.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
