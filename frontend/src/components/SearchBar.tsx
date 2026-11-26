import { Button, cn, InputGroup } from "@heroui/react";
import { Search, X } from "lucide-react";

function SearchBar({
  value,
  setValue,
  placeholder = "Search for courses",
  className = "",
  buttonText = "Search",
  buttonClassName = "",
  inputClassName = "",
}: {
  value: string;
  setValue: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  buttonText?: string;
  buttonClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <InputGroup className={cn("w-full", inputClassName)}>
        <InputGroup.Input
          name="course-search"
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
        />
        <InputGroup.Suffix className="pe-0">
          {value.length > 0 && (
            <Button
              aria-label="Clear"
              className="text-muted"
              size="sm"
              variant="ghost"
              type="button"
              onClick={() => setValue("")}
              isIconOnly
            >
              <X className="size-4" />
            </Button>
          )}
        </InputGroup.Suffix>
      </InputGroup>
      <Button className={buttonClassName}>
        <Search /> {buttonText}
      </Button>
    </div>
  );
}

export default SearchBar;
