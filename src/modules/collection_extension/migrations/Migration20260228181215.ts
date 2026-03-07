import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260228181215 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "collection_extension" drop constraint if exists "collection_extension_collection_id_unique";`);
    this.addSql(`create table if not exists "collection_extension" ("id" text not null, "collection_id" text not null, "image" text null, "color" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "collection_extension_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_collection_extension_collection_id_unique" ON "collection_extension" ("collection_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_collection_extension_deleted_at" ON "collection_extension" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "collection_extension" cascade;`);
  }

}
