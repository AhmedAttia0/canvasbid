import { apiCall } from "./api";

export const notificationService = {
  getNotifications: async () => {
    return await apiCall("/Notification", "GET", null, true);
  },
};
