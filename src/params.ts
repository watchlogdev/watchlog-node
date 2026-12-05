// Generated from the Watchlog OpenAPI document. Do not edit by hand.

import type { OpenString } from "./types.js";

/** Parameters for operations that take none. */
export type EmptyParams = Record<string, never>;

/** Parameters for `checkProduct()` — `POST /products/{id}/check`. */
export interface CheckProductParams {
  /** product_id returned when the product was added */
  id: string;
  /** Answer once the check is done (up to 45 seconds) Default: `false`. */
  wait?: boolean | undefined;
}

/** Parameters for `deleteProduct()` — `DELETE /products/{id}`. */
export interface DeleteProductParams {
  /** product_id returned when the product was added */
  id: string;
}

/** Parameters for `getProduct()` — `GET /products/{id}`. */
export interface GetProductParams {
  /** product_id returned when the product was added */
  id: string;
  /** History period in days. The free plan reads the last 30: history_days says which period was returned. Default: `90`. */
  days?: number | undefined;
}

/** Parameters for `getWatchHistory()` — `GET /history`. */
export interface GetWatchHistoryParams {
  /** watch reference number (126610LN), optionally narrowed to a condition and sellers' region (126610LN:used:europe), or listing id (id49860660) */
  watch_id: string;
  /** Currency of the prices: com (USD), eu (EUR), co.uk (GBP) Default: `"com"`. */
  marketplace?: OpenString<"com" | "eu" | "co.uk"> | undefined;
  /** History period in days. The free plan reads the last 30: history_days says which period was returned. Default: `90`. */
  days?: number | undefined;
}

/** Parameters for `listProducts()` — `GET /products`. */
export interface ListProductsParams {
  /** Only this reference */
  watch_id?: string | undefined;
  /** Only watches priced in this currency */
  marketplace?: OpenString<"com" | "eu" | "co.uk"> | undefined;
  /** Only the products of one of the app's watchlist filters. all: Every tracked product (default). drops: Cheaper now than when the product was added. target: At or below its target price. out_of_stock: No offer at the last check. attention: The last check didn't go through (last_error is set): no cred… Default: `"all"`. */
  filter?:
    | OpenString<
        "all" | "drops" | "target" | "out_of_stock" | "attention" | "paused"
      >
    | undefined;
  /** Page number Default: `1`. */
  page?: number | undefined;
  /** Products per page Default: `20`. */
  limit?: number | undefined;
}

/** Parameters for `searchWatches()` — `GET /search`. */
export interface SearchWatchesParams {
  /** Keywords */
  query: string;
  /** Currency of the prices: com (USD), eu (EUR), co.uk (GBP) Default: `"com"`. */
  marketplace?: OpenString<"com" | "eu" | "co.uk"> | undefined;
}

/** Parameters for `trackProduct()` — `POST /products`. */
export interface TrackProductParams {
  /** Reference number (126610LN), with its filters if any (126610LN:used:europe), listing id (id49860660) or listing link */
  product: string;
  /** Currency of the prices: com (USD), eu (EUR), co.uk (GBP) Default: `"com"`. */
  marketplace?: OpenString<"com" | "eu" | "co.uk"> | undefined;
  /** Email the owner when the price goes at or below this amount (on the free plan, for the first 5 products with an alert). null removes it. */
  target_price?: number | null | undefined;
  /** Minutes between two checks (1440 = daily). Checks faster than daily need a plan or a credit pack: every 60 minutes with a pack or Starter, 30 with Pro, 5 with Business. Default: `1440`. */
  interval_minutes?: number | undefined;
  /** Answer once the first check is done (up to 45 seconds) Default: `false`. */
  wait?: boolean | undefined;
}

/** Parameters for `updateProduct()` — `PATCH /products/{id}`. */
export interface UpdateProductParams {
  /** product_id returned when the product was added */
  id: string;
  /** Email the owner when the price goes at or below this amount (on the free plan, for the first 5 products with an alert). null removes it. */
  target_price?: number | null | undefined;
  /** Minutes between two checks (1440 = daily). Checks faster than daily need a plan or a credit pack: every 60 minutes with a pack or Starter, 30 with Pro, 5 with Business. */
  interval_minutes?: number | undefined;
  /** Email when the price drops or the product is back on the market (on the free plan, for the first 5 products with an alert) */
  alert_on_drop?: boolean | undefined;
  /** Stop checking (and charging) for now; false resumes, unless our team paused it (paused_by_team) */
  paused?: boolean | undefined;
}
