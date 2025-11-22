import axiosInstance from "../utils/axiosInstance";

// GET roles
export const getRoles = async (org_id: number, page: number, limit: number) => {
  const response = await axiosInstance.get("/get_roles_api", {
    params: { org_id, page, limit },
  });
  return response.data;
};
