import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Scan } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { data: suggestions = [] } = useQuery({
    queryKey: ["/api/products/autocomplete", query],
    enabled: query.length >= 2,
  });

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.length > 0) {
        onSearch(query);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, onSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: any) => {
    setQuery(suggestion.name);
    onSearch(suggestion.name);
    setShowSuggestions(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search for any product..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          className="pl-10 pr-12 py-3 rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent"
          data-testid="input-search"
        />
        <button 
          className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-accent rounded-md transition-colors"
          data-testid="button-barcode-scan"
        >
          <Scan className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      {/* Autocomplete Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-lg mt-1 shadow-lg z-10">
          <div className="p-2">
            {suggestions.map((suggestion: any) => (
              <div
                key={suggestion.id}
                className="flex items-center py-2 px-3 hover:bg-accent rounded-md cursor-pointer"
                onClick={() => handleSuggestionClick(suggestion)}
                data-testid={`suggestion-${suggestion.id}`}
              >
                <Search className="h-4 w-4 text-muted-foreground mr-3" />
                <span>{suggestion.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
