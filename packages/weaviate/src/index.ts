export {
  createWeaviateClient,
  getWeaviateClient,
  closeWeaviateClient,
  type WeaviateClient,
  type WeaviateClientOptions,
} from "./client.js";

export {
  PRODUCT_COLLECTION,
  ensureProductCollection,
  deleteProductCollection,
  type ProductVector,
} from "./schema.js";

export { upsertProduct, deleteProduct, syncProducts } from "./sync.js";

export {
  semanticSearch,
  hybridSearch,
  keywordSearch,
  getProductById,
  type SearchResult,
  type SearchOptions,
} from "./search.js";
