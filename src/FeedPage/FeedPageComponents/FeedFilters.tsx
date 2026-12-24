import type { UserTypeFilter } from "./FeedPageComponents.ts";

interface FeedFiltersProps {
  typeFilter: UserTypeFilter;
  onTypeChange: (value: UserTypeFilter) => void;
  locationFilter: string;
  onLocationChange: (value: string) => void;
  locations: string[];
}

function FeedFilters({
  typeFilter,
  onTypeChange,
  locationFilter,
  onLocationChange,
  locations,
}: FeedFiltersProps) {
  return (
    <div className="feed-filters">
      <select
        value={typeFilter}
        onChange={(e) => onTypeChange(e.target.value as UserTypeFilter)}
      >
        <option value="all">All types</option>
        <option value="employer">Employers</option>
        <option value="employee">Employees</option>
      </select>

      <select
        value={locationFilter}
        onChange={(e) => onLocationChange(e.target.value)}
      >
        <option value="all">All locations</option>
        {locations.map((loc) => (
          <option key={loc} value={loc}>
            {loc}
          </option>
        ))}
      </select>
    </div>
  );
}

export default FeedFilters;