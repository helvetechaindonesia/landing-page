export function normalizeWaNumber(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits || "6281931315944";
}

export function formatDisplayPhone(phone: string): string {
  const clean = normalizeWaNumber(phone);
  if (clean.startsWith("62")) {
    const local = clean.slice(2);
    if (local.length >= 10) {
      return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
    }
    return `+62 ${local}`;
  }
  return `+${clean}`;
}

export function buildWaUrl(phone: string, text: string): string {
  const clean = normalizeWaNumber(phone);
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function buildGmailUrl(
  email: string,
  subject: string,
  body: string
): string {
  const target = (email || "support@helvetecha.tech").trim();
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(target)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
