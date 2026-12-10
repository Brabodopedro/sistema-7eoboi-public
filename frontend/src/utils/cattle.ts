export const MAX_BOIS = 10;

export function calcularUltimoBoi(primeiroBoi: number, quantidade: number): number | null {
  if (quantidade <= 0) return null;
  if (quantidade > MAX_BOIS) return null;
  return (primeiroBoi + quantidade - 1) % 10;
}

export function atingiuLimiteBois(quantidade: number): boolean {
  return quantidade >= MAX_BOIS;
}
