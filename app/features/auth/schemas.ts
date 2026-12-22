import * as Yup from "yup";

export const newPasswordFields = {
  password: Yup.string()
    .min(8, "Use at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm your password"),
};

const phone = Yup.string()
  .trim()
  .matches(/^\+?[0-9\s().-]{7,32}$/, "Enter a valid phone number")
  .required("Phone number is required");

export const organizationDetailsSchema = Yup.object({
  organizationName: Yup.string()
    .trim()
    .max(160)
    .required("Organization name is required"),
  registrationNumber: Yup.string()
    .trim()
    .max(100)
    .required("Registration number is required"),
  contactEmail: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Organization email is required"),
  contactPhone: phone,
  country: Yup.string().required("Select a country"),
  state: Yup.string().trim().max(100).required("State is required"),
  address: Yup.string().trim().max(280).required("Address is required"),
});

export const administratorSchema = Yup.object({
  firstName: Yup.string().trim().max(100).required("First name is required"),
  lastName: Yup.string().trim().max(100).required("Last name is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Email is required"),
  phone,
  ...newPasswordFields,
});
