import { ScrollArea } from "@/components/ui/scroll-area";

interface CategoryFilterProps {
  categories: any[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({ 
  categories, 
  selectedCategory, 
  onCategoryChange 
}: CategoryFilterProps) {
  const allCategories = [
    { slug: "all", name: "All" },
    ...categories
  ];

  return (
    <div className="px-4 py-3 border-b border-border bg-card">
      <ScrollArea className="w-full">
        <div className="flex space-x-2 pb-2">
          {allCategories.map((category) => (
            <button
              key={category.slug}
              onClick={() => onCategoryChange(category.slug)}
              className={`px-4 py-2 rounded-full border transition-all duration-200 cursor-pointer whitespace-nowrap ${
                selectedCategory === category.slug
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border hover:bg-accent hover:border-primary"
              }`}
              data-testid={`category-${category.slug}`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
