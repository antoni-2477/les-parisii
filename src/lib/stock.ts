import { capProduct } from "./product";

export type StockInfo = { initial: number; sold: number; remaining: number };

export const isSoldOut = (s: StockInfo) => s.remaining <= 0;
export const stockCounter = (s: StockInfo) => `${Math.max(s.remaining, 0)} / ${s.initial}`;
export const maxPurchasable = (s: StockInfo) => Math.max(0, Math.min(capProduct.maxQuantity, s.remaining));
