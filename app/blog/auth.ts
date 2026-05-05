export const USERS: Record<string, string> = {
  alberto: "alberto",
  johan:   "johan",
};

export function checkLogin(user: string, pass: string): boolean {
  return USERS[user] === pass;
}