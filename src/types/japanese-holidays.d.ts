declare module "japanese-holidays" {
  export function between(from: Date, to: Date): { date: Date; name: string }[];
}
