// Age is never stored: only date_of_birth is (see docs/Data-model.md).
// Everything that shows or filters by age calls this.

// dateOfBirth is "YYYY-MM-DD". Returns whole years, or null if it is empty or invalid.
export function calculateAge(dateOfBirth: string | undefined | null, today: Date = new Date()): number | null {
  if (!dateOfBirth) return null;
  const [y, m, d] = dateOfBirth.split("-").map(Number);
  if (!y || !m || !d) return null;

  let age = today.getFullYear() - y;
  const hadBirthday = today.getMonth() + 1 > m || (today.getMonth() + 1 === m && today.getDate() >= d);
  if (!hadBirthday) age -= 1;
  return age >= 0 ? age : null;
}

// Today as "YYYY-MM-DD", used as the max of a date-of-birth picker.
export function todayISO(today: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}`;
}