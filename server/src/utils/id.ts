export function generateRoomCode(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  return code;
}

export function generateId(prefix = "p"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}


