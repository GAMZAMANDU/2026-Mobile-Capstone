export function generateInviteCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function isValidInviteCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}
