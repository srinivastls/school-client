type ApiClient = {
  get: (url: string) => Promise<{ data: unknown }>;
  post: (
    ...args: [string, unknown?]
  ) => Promise<{ status: number; data: unknown }>;
};

export const createPrincipalWhatsAppServices = (client: ApiClient) => ({
  getAnnouncements: async () => {
    const announcements: unknown[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const { data } = await client.get(
        `/principal/announcements/whatsapp?page=${page}&pageSize=50`
      );
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("The announcement list response was invalid.");
      }

      const response = data as {
        announcements?: unknown;
        pagination?: { totalPages?: unknown };
      };
      const nextTotalPages = response.pagination?.totalPages;
      if (
        !Array.isArray(response.announcements) ||
        typeof nextTotalPages !== "number" ||
        !Number.isInteger(nextTotalPages) ||
        nextTotalPages < 0
      ) {
        throw new Error("The announcement list response was invalid.");
      }

      announcements.push(...response.announcements);
      totalPages = nextTotalPages;
      page += 1;
    }

    return announcements;
  },

  sendFeeDueReminders: async (dueDate: string) =>
    client.post("/principal/fee-due-reminders/whatsapp", { dueDate }),

  sendAnnouncement: async (announcementId: string) =>
    client.post(
      `/principal/announcements/${encodeURIComponent(announcementId)}/whatsapp`
    ),
});
