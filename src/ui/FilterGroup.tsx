interface Option<T extends string> {
  value: T;
  label: string;
  count: number;
}

interface FilterGroupProps<T extends string> {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Radio buttons underneath, so arrow keys and screen readers work without any extra code. */
export function FilterGroup<T extends string>({ legend, options, value, onChange }: FilterGroupProps<T>) {
  return (
    <fieldset className="filters">
      <legend className="visually-hidden">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="filter">
          <input
            type="radio"
            name={legend}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>
            {option.label} <span className="filter-count">{option.count}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
