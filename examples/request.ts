import { WatchlogApiError, WatchlogClient } from "@watchlogdev/sdk";

const client = new WatchlogClient({ apiKey: process.env.WATCHLOG_API_KEY });

try {
  // Any endpoint, including ones released after this SDK version.
  const response = await client.request("GET", "/account");
  if (response.kind === "json") console.log(response.data);
} catch (error) {
  if (error instanceof WatchlogApiError) {
    console.error(`HTTP ${error.status}: ${error.message}`);
  } else {
    throw error;
  }
}
