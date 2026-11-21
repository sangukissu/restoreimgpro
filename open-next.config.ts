import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache"
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue"

export default defineCloudflareConfig({
  // ISR pages (revalidate = 3600 / 86400) are cached in the NEXT_INC_CACHE_R2_BUCKET bucket.
  incrementalCache: r2IncrementalCache,
  queue: memoryQueue,
})
