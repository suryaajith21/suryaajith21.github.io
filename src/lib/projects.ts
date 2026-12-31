const monthFormat = new Intl.DateTimeFormat('en', {
  month: 'short',
  timeZone: 'UTC',
});

export function formatPeriod(start: string, end: string) {
  const startMonth = monthFormat.format(new Date(`${start}-01T00:00:00Z`));
  const endMonth = monthFormat.format(new Date(`${end}-01T00:00:00Z`));
  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);

  if (start === end) return `${endMonth} ${endYear}`;
  if (startYear === endYear) return `${startMonth} – ${endMonth} ${endYear}`;
  return `${startMonth} ${startYear} – ${endMonth} ${endYear}`;
}

export function projectUrl(id: string, section: 'projects' | 'research' = 'projects') {
  return `/${section}/${id}/`;
}
