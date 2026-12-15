import { api } from "./client";
import { createPrincipalWhatsAppServices } from "./principalWhatsAppRequestFactory";

export const principalWhatsAppServices =
  createPrincipalWhatsAppServices({
    get: (url) => api.get(url),
    post: (url, data) => api.post(url, data),
  });
