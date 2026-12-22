const SOURCE_LABELS: Record<string, string> = {
  website: 'Website', ctv: 'CTV giới thiệu', ads: 'Quảng cáo', social: 'Mạng xã hội', other: 'Khác',
};

/** "Website · Website" says the same thing twice; show each part once. */
export function customerSourceLabel(type?: string | null, channel?: string | null) {
  const parts = [type ? SOURCE_LABELS[type] || type : '', channel || ''].filter(Boolean);
  return parts.filter((part, index) => parts.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index).join(' · ');
}
