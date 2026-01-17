export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground" data-testid="typing-indicator">
      <span className="text-sm font-medium">Hajur Baa is typing</span>
      <div className="flex gap-1">
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
        <span className="typing-dot w-1.5 h-1.5 bg-muted-foreground rounded-full" />
      </div>
    </div>
  );
}
