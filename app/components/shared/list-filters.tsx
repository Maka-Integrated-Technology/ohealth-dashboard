import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useDebouncedCallback } from "~/hooks/use-debounce";
import { cn } from "~/lib/utils/helpers";

export function SearchField({
  value,
  onCommit,
  placeholder,
  className,
}: {
  value: string;
  onCommit: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  const [input, setInput] = useState(value);
  const intent = useRef(value);
  const commit = useDebouncedCallback((next: string) => {
    if (intent.current === next) onCommit(next.trim());
  }, 300);

  useEffect(() => {
    if (value === intent.current.trim()) return;
    intent.current = value;
    setInput(value);
  }, [value]);

  return (
    <label
      className={cn(
        "border-input bg-background focus-within:ring-ring/50 flex h-10 min-w-0 items-center gap-2 rounded-lg border px-3 focus-within:ring-3",
        className
      )}
    >
      <Search className="text-muted-foreground size-4 shrink-0" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={input}
        onChange={(event) => {
          intent.current = event.target.value;
          setInput(event.target.value);
          commit(event.target.value);
        }}
        className="placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-sm outline-none"
      />
    </label>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const known = options.some((option) => option.value === value);
  return (
    <Select
      value={known ? value : "all"}
      onValueChange={(next) => onChange(next === "all" ? "" : next)}
    >
      <SelectTrigger
        aria-label={label}
        className={cn("w-full data-[size=default]:h-10", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value="all">{label}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
