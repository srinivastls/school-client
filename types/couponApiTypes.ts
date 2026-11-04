import {
  Coupon,
  CouponDiscountType,
  CouponStatus,
} from "./entityTypes";

export type GetAllCouponsResponse = { coupons: Coupon[] };

export type CreateCouponRequest = {
  code: string;
  discount: string;
  discountType: CouponDiscountType;
  classNumber: string;
  academicYearId: string;
};

export type UpdateCouponRequest = {
  currentCode: string;
  code?: string;
  discount?: string;
  discountType?: CouponDiscountType;
  classNumber?: string;
  academicYearId?: string;
};

export type EditCouponStatusRequest = {
  code: string;
  status: CouponStatus;
};

export type DeleteCouponRequest = {
  code: string;
};
