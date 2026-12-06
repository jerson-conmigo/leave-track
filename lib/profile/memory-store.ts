import { mockDb } from "@/lib/data/mock/store";
import type { ProfileStore } from "@/lib/profile/store";

export const memoryProfileStore: ProfileStore = {
  async revokeOtherSessions(userId, at) {
    const user = mockDb.users.find((u) => u.id === userId);
    if (user) user.sessionsValidAfter = at.toISOString();
  },
};
