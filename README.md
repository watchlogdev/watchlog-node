# Watchlog Node.js SDK

The official Node.js and TypeScript SDK for the [Watchlog](https://www.watchlog.dev) watch price tracking API.

Track watch prices, by reference number or single listing, with a scheduled watchlist, price history and alerts.

The SDK exposes **9 typed methods**, one per documented endpoint, plus a generic `request()` for anything else.

## Requirements

- Node.js 20 or newer

## Installation

```sh
npm install @watchlogdev/sdk
```

The SDK works with TypeScript and JavaScript (ES modules). The examples below use TypeScript; JavaScript users can use the same API by omitting TypeScript-only syntax.

## Get your API key

[Sign up for Watchlog](https://www.watchlog.dev/signup) or sign in to your existing account, then copy your API key from the [dashboard](https://www.watchlog.dev/app). Store it securely, for example in the `WATCHLOG_API_KEY` environment variable, which the client reads by default.

## Quick start

```ts
import { WatchlogClient } from "@watchlogdev/sdk";

const client = new WatchlogClient({ apiKey: process.env.WATCHLOG_API_KEY });

const response = await client.searchWatches({ query: "submariner" });
console.log(response.data);
```

Every method takes a parameter object that mirrors the [API reference](https://www.watchlog.dev/docs) (snake_case names, exactly as documented) and an optional `RequestOptions` object.

## HTTP methods

Each method uses the HTTP verb of its endpoint. `GET` and `DELETE` send parameters in the query string; `POST` and `PATCH` send them as a JSON body, except `wait` on `/products/{id}/check`, which stays in the query string. A `null` in a JSON body is sent: `updateProduct({ id, target_price: null })`, or `clearTargetPrice(id)`, removes the target price.

`undefined` is omitted, `null` and empty arrays are left out of the query string, `false` and `0` are sent, and arrays repeat the parameter name (`a=1&a=2`).

## Any endpoint

`request()` reaches any path, including endpoints released after this SDK version:

```ts
const response = await client.request("GET", "/account");
```

## Responses

- `JsonResponse` — `kind: "json"`, the parsed body in `data` (pass a type argument to type it: `client.searchWatches<MyType>(…)`).
- `BinaryResponse` — `kind: "binary"`, the body in `bytes` and its `contentType`.

Both keep the buffered `rawResponse` (status, headers, content type, body bytes).

## Errors

```ts
import { WatchlogApiError } from "@watchlogdev/sdk";

try {
  await client.searchWatches({ query: "submariner" });
} catch (error) {
  if (error instanceof WatchlogApiError) {
    console.error(error.status, error.message, error.responseBody);
  }
  throw error;
}
```

| Error                           | When                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| `WatchlogConfigurationError`    | Missing API key, invalid options or unsupported method.                                    |
| `WatchlogSerializationError`    | A required parameter is missing or a value can't be sent.                                  |
| `WatchlogTransportError`        | Network failure or client-side timeout.                                                    |
| `WatchlogApiError`              | The API answered with a non-2xx status (`status`, `errorCode`, `message`, `responseBody`). |
| `WatchlogResponseDecodingError` | A success response could not be decoded.                                                   |

All of them extend `WatchlogError`. Common statuses: `400` invalid parameters, `401` invalid API key, `402` no credits left, `429` rate limit exceeded.

## Retries

Requests are retried up to 3 times after a network error, a `408`, `500`, `502`, `503` or `504`. Other statuses, such as `400`, `401`, `402`, `404` or `429`, and client-side timeouts are not retried: the API's rate limits last until the hour (or the day) is over, and on the free plan every retry would count as a request. The delay starts at 1 second and grows 1.5× per retry (capped at 30 seconds); a `Retry-After` header wins.

```ts
const client = new WatchlogClient({ maxRetries: 5, retryDelay: 500 });

// or for one request
await client.searchWatches({ query: "submariner" }, { maxRetries: 0 });
```

## Batch requests

`batch()` runs a task per item with at most 10 in flight (`concurrency`), and returns one result per item in input order, shaped like `Promise.allSettled`. One failure never stops the others.

```ts
const inputs = ["submariner", "speedmaster", "royal oak"];
const results = await client.batch(
  inputs,
  (query) => client.searchWatches({ query }),
  { concurrency: 5 },
);

for (const result of results) {
  if (result.status === "fulfilled") console.log(result.value.data);
  else console.error(inputs[result.index], result.reason);
}
```

| Constant                 | Default  | Description                                     |
| ------------------------ | -------- | ----------------------------------------------- |
| `DEFAULT_CONCURRENCY`    | `10`     | Tasks run at the same time by batch             |
| `DEFAULT_TIMEOUT_MS`     | `120000` | Request timeout (milliseconds)                  |
| `MAX_RETRIES`            | `3`      | Retry attempts after a network error, a 408/5xx |
| `RETRY_BACKOFF_FACTOR`   | `1.5`    | Exponential backoff multiplier                  |
| `DEFAULT_RETRY_DELAY_MS` | `1000`   | Delay before the first retry (milliseconds)     |

## Timeouts and cancellation

```ts
const client = new WatchlogClient({ timeout: 60_000 }); // default 120000 ms, 0 disables

await client.searchWatches(
  { query: "submariner" },
  {
    signal: AbortSignal.timeout(30_000),
  },
);
```

## Advanced: custom Fetch transport

```ts
import { WatchlogClient, type WatchlogFetch } from "@watchlogdev/sdk";

const loggingFetch: WatchlogFetch = async (input, init) => {
  const response = await fetch(input, init);
  console.log(init.method, String(input), response.status);
  return response;
};

const client = new WatchlogClient({ fetch: loggingFetch });
```

## Endpoints

9 methods, generated from the [OpenAPI document](https://www.watchlog.dev/openapi.json).

| Method              | HTTP                        | Description                                                                                                                                  |
| ------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkProduct()`    | POST `/products/{id}/check` | Asks for a check right away (1 credit), at most once per 5 minutes; earlier calls return the product unchanged. A paused product has to be…  |
| `deleteProduct()`   | DELETE `/products/{id}`     | Removes the product and its price history.                                                                                                   |
| `getAccount()`      | GET `/account`              | Your plan, the credits left (monthly allowance and packs), how many products you track and the credits they use per month, the credits each… |
| `getProduct()`      | GET `/products/{id}`        | The product's latest state and every price read of the period, oldest first. The history covers every read of this reference on this market… |
| `getWatchHistory()` | GET `/history`              | Every price Watchlog read for a reference or listing id in a currency over the period, whoever tracks it, oldest first, with the lowest, hi… |
| `listProducts()`    | GET `/products`             | Your watchlist, newest first, with each product's latest state and its recent prices (trend). Filter with watch_id (and marketplace) to kno… |
| `searchWatches()`   | GET `/search`               | Watch models matching the keywords first (watch_id is their reference number, price the lowest asking price last seen across the whole mark… |
| `trackProduct()`    | POST `/products`            | Adds a watch to your watchlist: a model by its reference number (126610LN), priced at the lowest asking price among the current listings th… |
| `updateProduct()`   | PATCH `/products/{id}`      | Target price, drop alerts, check interval, or pause. Send only what changes. On the free plan, alerts (price drop, back on the market, targ… |

## All Watchlog SDKs

| SDK        | Package                                                                | Install                                     |
| ---------- | ---------------------------------------------------------------------- | ------------------------------------------- |
| Node.js    | [`@watchlogdev/sdk`](https://www.npmjs.com/package/@watchlogdev/sdk)   | `npm install @watchlogdev/sdk`              |
| Python     | [`watchlogdev`](https://pypi.org/project/watchlogdev/)                 | `pip install watchlogdev`                   |
| Go         | [`watchlog-go`](https://pkg.go.dev/github.com/watchlogdev/watchlog-go) | `go get github.com/watchlogdev/watchlog-go` |
| .NET       | [`Watchlog`](https://www.nuget.org/packages/Watchlog)                  | `dotnet add package Watchlog`               |
| Ruby       | [`watchlogdev`](https://rubygems.org/gems/watchlogdev)                 | `gem install watchlogdev`                   |
| PHP        | [`watchlogdev/sdk`](https://packagist.org/packages/watchlogdev/sdk)    | `composer require watchlogdev/sdk`          |
| Java       | [`watchlog-java`](https://github.com/watchlogdev/watchlog-java)        | build from source, see its README           |
| CLI        | [`@watchlogdev/cli`](https://www.npmjs.com/package/@watchlogdev/cli)   | `npm install -g @watchlogdev/cli`           |
| MCP server | [`@watchlogdev/mcp`](https://www.npmjs.com/package/@watchlogdev/mcp)   | `npx -y @watchlogdev/mcp`                   |

## Trademarks

Watch brand and model names are trademarks of their respective owners. Watchlog is an independent service, not affiliated with any watch brand, dealer or marketplace.

## License

MIT — see [LICENSE](LICENSE).
