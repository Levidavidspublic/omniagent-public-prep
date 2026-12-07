// Coins offered on the checkout screen (O-24). `ticker` is NOWPayments'
// pay_currency. USDT exists on several networks; sending on the wrong one loses
// the money, so the network is named wherever the amount is shown.

export const COINS = [
  { id: "btc", label: "BTC", ticker: "btc", network: null },
  { id: "eth", label: "ETH", ticker: "eth", network: null },
  { id: "usdt", label: "USDT", ticker: "usdttrc20", network: "TRC20" },
  { id: "ltc", label: "LTC", ticker: "ltc", network: null },
] as const;

export type Coin = (typeof COINS)[number];
export type CoinId = Coin["id"];

export function coinById(raw: unknown): Coin | null {
  return COINS.find((coin) => coin.id === raw) ?? null;
}

/** "USDT (TRC20)" where the network matters, otherwise just the symbol. */
export function coinName(coin: Coin): string {
  return coin.network ? `${coin.label} (${coin.network})` : coin.label;
}
