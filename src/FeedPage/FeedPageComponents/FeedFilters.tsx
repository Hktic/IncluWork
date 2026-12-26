
import type { UserTypeFilter } from "./FeedPageComponents.ts";

interface FeedFiltersProps {
  typeFilter: UserTypeFilter;
  onTypeChange: (value: UserTypeFilter) => void;
  locationFilter: string;
  onLocationChange: (value: string) => void;
  locations: string[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

function FeedFilters({
  typeFilter,
  onTypeChange,
  locationFilter,
  onLocationChange,
  locations,
  searchQuery,
  onSearchChange,
}: FeedFiltersProps) {
  return (
    <div className="feed-filters">

      <label>
        Pretraga
        <input
          type="search"
          placeholder="Ime, kompanija, zanimanje, vještina..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </label>

      <label>
        Tip korisnika
        <select
          value={typeFilter}
          onChange={(e) =>
            onTypeChange(e.target.value as UserTypeFilter)
          }
        >
          <option value="all">Svi korisnici</option>
          <option value="employer">Poslodavci</option>
          <option value="employee">Radnici</option>
        </select>
      </label>

      <label>
        Lokacija
        <select
          value={locationFilter}
          onChange={(e) => onLocationChange(e.target.value)}
        >
          <option value="all">Svi gradovi</option>

          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </label>

    </div>
  );
}

export default FeedFilters;
