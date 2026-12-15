import {
  CreateCouponRequest,
  DeleteCouponRequest,
  EditCouponStatusRequest,
  GetAllCouponsResponse,
  UpdateCouponRequest,
} from "../types";
import { api } from "./client";

const endpoints = {
  getAll: "/coupon/getAll",
  create: "/coupon/create",
  update: "/coupon/update",
  editStatus: "/coupon/editstatus",
  delete: "/coupon/delete",
};

const getAllCoupons = async () => {
  const { data } = await api.get<GetAllCouponsResponse>(endpoints.getAll);
  return data;
};

const createCoupon = async (payload: CreateCouponRequest) => {
  return api.post(endpoints.create, payload);
};

const updateCoupon = async (payload: UpdateCouponRequest) =>
  api.put(endpoints.update, payload);

const editCouponStatus = async (payload: EditCouponStatusRequest) =>
  api.post(endpoints.editStatus, payload);

const deleteCoupon = async (payload: DeleteCouponRequest) =>
  api.delete(endpoints.delete, { data: payload });

export const couponServices = {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  editCouponStatus,
  deleteCoupon,
};
