import { appointmentHandlers } from "./appointments";
import { earningsHandlers } from "./earnings";
import { profileSetupHandlers } from "./profile-setup";
import { professionalHandlers } from "./professional";
import { reviewsHandlers } from "./reviews";
import { chatHandlers } from "./chat";
import { patientsHandlers } from "./patients";
import { availabilityHandlers } from "./availability";
import { authHandlers } from "./auth";
import { accountHandlers } from "./account";
import { pharmacyHandlers } from "./pharmacy";
import { verificationHandlers } from "./verification";

export const handlers = [
  ...appointmentHandlers,
  ...earningsHandlers,
  ...profileSetupHandlers,
  ...professionalHandlers,
  ...reviewsHandlers,
  ...chatHandlers,
  ...patientsHandlers,
  ...availabilityHandlers,
  ...authHandlers,
  ...accountHandlers,
  ...pharmacyHandlers,
  ...verificationHandlers,
];
