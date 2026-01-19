/**
 * Schema hint file format for Keystatic → Directus sync.
 *
 * This is a copy of scripts/lib/schema-types.ts for use in packages.
 * Keep in sync with the source file.
 *
 * @see scripts/lib/schema-types.ts
 */

/** Directus collection schema definition */
export interface SchemaHint {
  /** Directus collection name (e.g., "clients", "projects") */
  collection: string;

  /** Optional: Human-readable name for Directus admin */
  display_name?: string;

  /** Optional: Directus material icon name (e.g., "business", "folder") */
  icon?: string;

  /** If true, collection has only one item (singleton) */
  singleton?: boolean;

  /**
   * Fields synced FROM Keystatic content files.
   * These are defined in the JSON files and pushed to Directus.
   */
  fields: Record<string, FieldDefinition>;

  /**
   * Fields that exist ONLY in Directus.
   * Created during collection setup but NOT overwritten by sync.
   * Use for: status, timestamps, computed fields, etc.
   */
  runtime_fields?: Record<string, FieldDefinition>;

  /**
   * Relationships to other collections.
   * Created as M2O (many-to-one) or O2M (one-to-many) fields in Directus.
   */
  relations?: Record<string, RelationDefinition>;
}

export interface FieldDefinition {
  /** Directus field type */
  type: FieldType;

  /** If true, field is required in Directus admin */
  required?: boolean;

  /** Directus interface (auto-inferred if not specified) */
  interface?: string;

  /** For select/radio: available options */
  options?: string[];

  /** Default value for new items */
  default?: unknown;

  /** Help text shown in Directus admin */
  note?: string;

  /** If true, field is hidden in Directus admin */
  hidden?: boolean;
}

export type FieldType =
  | 'string'
  | 'text' // Multiline text
  | 'integer'
  | 'float'
  | 'decimal'
  | 'boolean'
  | 'datetime'
  | 'date'
  | 'time'
  | 'json'
  | 'uuid'
  | 'geometry.Point'
  | 'geometry.LineString'
  | 'geometry.Polygon';

export interface RelationDefinition {
  /** Related collection name */
  collection: string;

  /** Relationship type (M2O = many-to-one, O2M = one-to-many) */
  type: 'M2O' | 'O2M';

  /** Field name for the foreign key (auto-generated if not specified) */
  field?: string;
}
