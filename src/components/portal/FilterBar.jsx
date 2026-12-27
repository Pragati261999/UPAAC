import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function FilterBar({ search, onSearch, placeholder = "Search…", children }) {
  const [term, setTerm] = useState(search ?? "");

  useEffect(() => {
    setTerm(search ?? "");
  }, [search]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(term.trim());
      }}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={placeholder} className="pl-9" />
      </div>
      {children}
      <Button type="submit">Search</Button>
    </form>
  );
}