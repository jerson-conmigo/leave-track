import "server-only";
import { repository } from "@/lib/data/repositories";
import { getSql } from "@/lib/db/postgres";
import { memoryPhotoStore } from "@/lib/photos/memory-store";
import { createPostgresPhotoStore } from "@/lib/photos/postgres-store";
import type { PhotoDeps } from "@/lib/photos/service";
import type { PhotoStore } from "@/lib/photos/store";

export { getPhoto, removePhoto, uploadPhoto } from "@/lib/photos/service";

export function getPhotoStore(): PhotoStore {
  const sql = getSql();
  return sql ? createPostgresPhotoStore(sql) : memoryPhotoStore;
}

export function getPhotoDeps(): PhotoDeps {
  return {
    store: getPhotoStore(),
    userExists: async (id) => (await repository.getUserById(id)) !== null,
  };
}
