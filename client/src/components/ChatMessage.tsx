import type { Message } from "@shared/schema";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4 animate-fade-in`}
      data-testid={`message-${message.role}-${message.id}`}
    >
      <div
        className={`max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl ${
          isUser
            ? "bg-muted text-foreground rounded-br-sm"
            : "bg-card text-card-foreground rounded-bl-sm border border-card-border"
        }`}
      >
        <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
      </div>
    </div>
  );
}

interface StreamingMessageProps {
  content: string;
  isComplete: boolean;
}

export function StreamingMessage({ content, isComplete }: StreamingMessageProps) {
  return (
    <div className="flex justify-start mb-4 animate-fade-in" data-testid="message-streaming">
      <div className="max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl bg-card text-card-foreground rounded-bl-sm border border-card-border">
        <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">
          {content}
          {!isComplete && <span className="typewriter-cursor" />}
        </p>
      </div>
    </div>
  );
}
