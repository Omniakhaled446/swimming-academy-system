interface TimeInputProps {
  label: string;
  value: string; // "09:00 AM"
  onChange: (value: string) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");
const hourOptions = Array.from({ length: 12 }, (_, i) => pad(i + 1));
const minuteOptions = Array.from({ length: 12 }, (_, i) => pad(i * 5));

export default function TimeInput({ label, value, onChange }: TimeInputProps) {
  const [clock, period] = value.split(" ");
  const [hour, minute] = clock.split(":");
  const selectStyle = "rounded-lg border border-gray-200 bg-white p-2 text-sm";

  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-xs text-gray-500">{label}</span>

      <select
        aria-label={`${label} hour`}
        value={hour}
        onChange={(e) => onChange(`${e.target.value}:${minute} ${period}`)}
        className={selectStyle}
      >
        {hourOptions.map((h) => (
          <option key={h}>{h}</option>
        ))}
      </select>

      <span>:</span>

      <select
        aria-label={`${label} minutes`}
        value={minute}
        onChange={(e) => onChange(`${hour}:${e.target.value} ${period}`)}
        className={selectStyle}
      >
        {minuteOptions.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>

      <button
        type="button"
        aria-label={`${label} AM or PM`}
        onClick={() =>
          onChange(`${hour}:${minute} ${period === "AM" ? "PM" : "AM"}`)
        }
        className="rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-primary hover:bg-light-accent"
      >
        {period}
      </button>
    </div>
  );
}
