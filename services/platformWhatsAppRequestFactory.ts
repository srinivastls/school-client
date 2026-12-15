type ApiClient<TResponse> = {
  get: (url: string) => Promise<{ data: TResponse }>;
  patch: (url: string, data: unknown) => Promise<{ data: TResponse }>;
};

export const createPlatformWhatsAppServices = <
  TResponse,
  TUpdate extends { enabled: object },
>(client: ApiClient<TResponse>) => ({
  getWhatsAppSettings: async (schoolId: string) =>
    (
      await client.get(
        `/platform/schools/${encodeURIComponent(schoolId)}/whatsapp`
      )
    ).data,

  updateWhatsAppSettings: async (
    schoolId: string,
    data: TUpdate
  ) =>
    (
      await client.patch(
        `/platform/schools/${encodeURIComponent(schoolId)}/whatsapp`,
        data
      )
    ).data,
});
