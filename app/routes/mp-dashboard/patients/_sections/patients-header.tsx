import { FilterSelect, SearchField } from "~/components/shared/list-filters";

const SORT_OPTIONS = [
  { value: "patient-asc", label: "Name A–Z" },
  { value: "patient-desc", label: "Name Z–A" },
  { value: "last_visit-desc", label: "Latest visit" },
  { value: "last_visit-asc", label: "Oldest visit" },
  { value: "condition-asc", label: "Condition" },
];

interface PatientsHeaderProps {
  search: string;
  condition: string;
  sort: string;
  onChange: (key: string, value: string) => void;
}

export function PatientsHeader({
  search,
  condition,
  sort,
  onChange,
}: PatientsHeaderProps) {
  return (
    <div className="mb-6 grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_180px]">
      <SearchField
        value={search}
        placeholder="Search patients by name, ID or condition"
        onCommit={(value) => onChange("search", value)}
      />
      <SearchField
        value={condition}
        placeholder="Filter by condition"
        onCommit={(value) => onChange("condition", value)}
      />
      <FilterSelect
        label="Default order"
        value={sort}
        options={SORT_OPTIONS}
        onChange={(value) => onChange("sort", value)}
      />
    </div>
  );
}
