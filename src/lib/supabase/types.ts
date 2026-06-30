/**
 * Tipos de la base de datos.
 *
 * Mantenidos a mano por ahora (un solo conjunto de tablas). Cuando crezca el
 * esquema, regenéralos desde la BD local:
 *   npx supabase gen types typescript --local > src/lib/supabase/types.ts
 */

export type Category = {
  id: string;
  name: string;
  slug: string;
  color: string;
  owner_id: string;
  created_at: string;
};

export type Bookmark = {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  favicon_url: string | null;
  screenshot_url: string | null;
  notes: string | null;
  is_favorite: boolean;
  status: string;
  category_id: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

export type Tag = {
  id: string;
  name: string;
  created_at: string;
};

export type Collection = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  created_at: string;
};

type Insert<T, Optional extends keyof T> = Omit<T, Optional> &
  Partial<Pick<T, Optional>>;

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: Category;
        Insert: Insert<Category, "id" | "created_at" | "owner_id">;
        Update: Partial<Category>;
        Relationships: [];
      };
      bookmarks: {
        Row: Bookmark;
        Insert: Insert<
          Bookmark,
          | "id"
          | "created_at"
          | "updated_at"
          | "title"
          | "description"
          | "favicon_url"
          | "screenshot_url"
          | "notes"
          | "is_favorite"
          | "status"
          | "category_id"
          | "owner_id"
        >;
        Update: Partial<Bookmark>;
        Relationships: [];
      };
      tags: {
        Row: Tag;
        Insert: Insert<Tag, "id" | "created_at">;
        Update: Partial<Tag>;
        Relationships: [];
      };
      bookmark_tags: {
        Row: { bookmark_id: string; tag_id: string };
        Insert: { bookmark_id: string; tag_id: string };
        Update: Partial<{ bookmark_id: string; tag_id: string }>;
        Relationships: [];
      };
      collections: {
        Row: Collection;
        Insert: Insert<Collection, "id" | "created_at" | "owner_id">;
        Update: Partial<Collection>;
        Relationships: [];
      };
      collection_bookmarks: {
        Row: { collection_id: string; bookmark_id: string };
        Insert: { collection_id: string; bookmark_id: string };
        Update: Partial<{ collection_id: string; bookmark_id: string }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
