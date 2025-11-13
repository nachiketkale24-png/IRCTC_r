// Generate 10-character PNR (IRCTC style)
export default function generatePNR() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let pnr = "";
  // First 3 characters are letters
  for (let i = 0; i < 3; i++) {
    pnr += chars[Math.floor(Math.random() * 26)];
  }
  // Next 7 characters are alphanumeric
  for (let i = 0; i < 7; i++) {
    pnr += chars[Math.floor(Math.random() * chars.length)];
  }
  return pnr;
}
