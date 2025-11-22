import axiosInstance from "@/utils/axiosInstance";

// GET Department List
export const getDepartments = async (org_id: number, page: number, limit: number) => {
  const response = await axiosInstance.get(
    `/get_department?org_id=${org_id}&page=${page}&limit=${limit}`
  );
  return response.data;
};

// CREATE Department
export const createDepartment = async (payload: any) => {
  const response = await axiosInstance.post(`/create_department`, payload);
  return response.data;
};

// UPDATE Department
export const updateDepartment = async (payload: any) => {
  const response = await axiosInstance.put(`/update_department`, payload);
  return response.data;
};

// DELETE Department
export const deleteDepartment = async (id: number, org_id: number) => {
  const response = await axiosInstance.delete(
    `/delete_department?id=${id}&org_id=${org_id}`
  );
  return response.data;
};
