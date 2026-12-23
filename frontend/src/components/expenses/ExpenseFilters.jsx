import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import { EXPENSE_CATEGORIES } from "../../utils/constants";

export default function ExpenseFilters({
  rooms,
  filters,
  onChange,
  onReset,
}) {
  return (
    <div className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
      <Input
        id="filterSearch"
        name="search"
        label="Search"
        placeholder="Title, category, or payer..."
        value={filters.search}
        onChange={(e) => onChange("search", e.target.value)}
      />

      <Select
        id="filterRoom"
        name="roomId"
        label="Room"
        value={filters.roomId}
        onChange={(e) => onChange("roomId", e.target.value)}
      >
        <option value="">All rooms</option>
        {rooms.map((room) => (
          <option key={room.id} value={room.id}>
            {room.room_name}
          </option>
        ))}
      </Select>

      <Select
        id="filterCategory"
        name="category"
        label="Category"
        value={filters.category}
        onChange={(e) => onChange("category", e.target.value)}
      >
        <option value="">All categories</option>
        {EXPENSE_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </Select>

      <Button type="button" variant="outline" onClick={onReset}>
        Reset filters
      </Button>
    </div>
  );
}
