// Format-only checks for the chat sign-up form (no OTP / real verification yet).
const clean = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const NAME_RE = /^[\p{L}][\p{L}\p{M} .'-]*$/u;

function validateJoin(body = {}) {
  const name = clean(body.name, 60);
  const company = clean(body.company, 80);
  const email = clean(body.email, 120).toLowerCase();
  const phoneRaw = clean(body.phone, 25);
  const hiringFor = clean(body.hiringFor, 80);
  const errors = {};

  if (name.length < 2) errors.name = "Please enter your name.";
  else if (!NAME_RE.test(name)) errors.name = "Name can only have letters, spaces, . ' and -";

  if (company.length < 2) errors.company = "Please enter your company or organisation.";

  let phone = "";
  if (phoneRaw) {
    if (!/^\+?[\d\s()-]+$/.test(phoneRaw)) errors.phone = "Phone can only have digits, spaces, +, - and ( ).";
    else {
      const digits = phoneRaw.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) errors.phone = "Phone number should have 10 to 13 digits.";
      else phone = (phoneRaw.trim().startsWith("+") ? "+" : "") + digits;
    }
  }

  if (email && !EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";
  if (!email && !phoneRaw) errors.contact = "Add an email or a phone number so Jawad can reach you.";

  return { ok: Object.keys(errors).length === 0, errors, data: { name, company, email, phone, hiringFor } };
}

function cleanMessage(text) {
  const t = String(text ?? "").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t.slice(0, 1000);
}

module.exports = { validateJoin, cleanMessage };
