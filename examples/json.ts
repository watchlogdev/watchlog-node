import { WatchlogClient } from "@watchlogdev/sdk";

const client = new WatchlogClient({ apiKey: process.env.WATCHLOG_API_KEY });

const response = await client.searchWatches({ query: "submariner" });
console.log(JSON.stringify(response.data, null, 2));
