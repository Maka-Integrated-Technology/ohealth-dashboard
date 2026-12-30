import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { useSendPharmacyMessage } from "~/features/pharmacy/hooks";
import type { Conversation } from "~/features/pharmacy/types";
import { cn } from "~/lib/utils/helpers";
import { StatusPill } from "../../../_sections/_primitives";

interface ConversationThreadProps {
  conversation: Conversation;
  onBack: () => void;
}

export function ConversationThread({
  conversation,
  onBack,
}: ConversationThreadProps) {
  const [draft, setDraft] = useState("");
  const { mutate: sendMessage, isPending } = useSendPharmacyMessage();
  const listRef = useRef<HTMLUListElement>(null);
  const messageCount = conversation.messages.length;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messageCount]);

  function handleSend() {
    const text = draft.trim();
    if (!text || isPending) return;
    sendMessage(
      { id: conversation.id, text },
      { onSuccess: () => setDraft("") }
    );
  }

  return (
    <div className="flex min-w-0 flex-col">
      <header className="border-border flex items-center gap-3 border-b p-4">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to conversations"
          className="lg:hidden"
          onClick={onBack}
        >
          <ArrowLeft />
        </Button>
        <div className="min-w-0 flex-1 text-sm">
          <h2 className="font-semibold">{conversation.patient}</h2>
          <p className="text-muted-foreground text-xs">
            {conversation.reference}
          </p>
        </div>
        <StatusPill status={conversation.status} />
      </header>

      <p className="bg-primary/5 text-muted-foreground m-4 mb-0 flex items-center gap-2 rounded-lg p-3 text-xs">
        <ShieldCheck className="size-4 shrink-0" /> Share only the information
        needed to resolve this request.
      </p>

      <ul
        ref={listRef}
        aria-label="Messages"
        className="h-80 flex-1 space-y-3 overflow-y-auto p-4 text-sm"
      >
        {conversation.messages.map((message) => (
          <li
            key={message.id}
            className={cn(
              "flex flex-col",
              message.fromPharmacy ? "items-end" : "items-start"
            )}
          >
            <p
              className={cn(
                "max-w-[85%] rounded-xl px-3 py-2 break-words",
                message.fromPharmacy ? "bg-primary/10" : "bg-muted"
              )}
            >
              {message.text}
            </p>
            <time
              dateTime={message.at}
              className="text-muted-foreground mt-1 text-xs"
            >
              {format(new Date(message.at), "h:mm a")}
            </time>
          </li>
        ))}
      </ul>

      <form
        className="border-border space-y-3 border-t p-4"
        onSubmit={(event) => {
          event.preventDefault();
          handleSend();
        }}
      >
        <Textarea
          aria-label="Message"
          placeholder="Write a message…"
          maxLength={2000}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            className="h-10 px-4"
            disabled={!draft.trim()}
            isLoading={isPending}
          >
            <Send /> Send
          </Button>
        </div>
      </form>
    </div>
  );
}
