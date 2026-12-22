import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { Camera } from "lucide-react";
import * as Yup from "yup";
import { SettingsCard } from "~/components/settings/settings-card";
import { FormInput } from "~/components/shared/form-input";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Skeleton } from "~/components/ui/skeleton";
import {
  useProfessionalProfile,
  useSpecialities,
  useUpdateProfessional,
  useUploadPhoto,
} from "~/features/account/hooks";
import type { ProfessionalProfile } from "~/features/account/types";
import type { AccountContext } from "~/features/auth/account-context";
import { useMe } from "~/features/auth/hooks";
import { notifyError } from "~/lib/utils/toast";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const schema = Yup.object({
  firstName: Yup.string().trim().max(100).required("First name is required"),
  lastName: Yup.string().trim().max(100).required("Last name is required"),
  phone: Yup.string()
    .trim()
    .matches(/^\+?[0-9\s().-]{7,32}$/, "Enter a valid phone number"),
  years: Yup.number()
    .typeError("Enter a whole number")
    .integer("Enter a whole number")
    .min(0, "Enter a valid number of years")
    .max(70, "Enter a valid number of years")
    .required("Years of experience is required"),
  fee: Yup.number()
    .typeError("Enter a valid price")
    .min(0, "Price cannot be negative")
    .required("Consultation price is required"),
  about: Yup.string().trim().max(1000),
});

export function ProfilePanel() {
  const account = useMe().data?.account_context.account;
  const { data: profile, isError } = useProfessionalProfile();

  if (isError || profile === null)
    return (
      <SettingsCard
        title="Edit profile"
        description="We couldn't load your profile. Refresh the page to try again."
      />
    );
  if (!account || !profile) return <Skeleton className="h-96 w-full" />;
  return (
    <>
      <PhotoCard account={account} profile={profile} />
      <ProfileForm account={account} profile={profile} />
    </>
  );
}

interface PanelProps {
  account: AccountContext["account"];
  profile: ProfessionalProfile;
}

function PhotoCard({ account, profile }: PanelProps) {
  const [preview, setPreview] = useState("");
  const { mutate: uploadPhoto, isPending } = useUploadPhoto();
  const savedImage = [profile.image, account.profile.image].find((image) =>
    /^(https?:|data:image\/)/.test(image ?? "")
  );

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  function handlePhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      notifyError({ message: "Choose a JPG, PNG or WebP image." });
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      notifyError({ message: "Choose an image smaller than 5 MB." });
      return;
    }
    uploadPhoto(file, {
      onSuccess: () => setPreview(URL.createObjectURL(file)),
    });
  }

  return (
    <SettingsCard title="Edit profile">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <Avatar className="size-24">
            <AvatarImage
              src={preview || savedImage || undefined}
              alt=""
              className="object-cover"
            />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">
              {account.first_name.charAt(0)}
              {account.last_name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <label className="bg-primary text-primary-foreground border-background focus-within:ring-ring/50 absolute right-0 bottom-0 flex size-8 cursor-pointer items-center justify-center rounded-full border-2 focus-within:ring-3">
            <Camera className="size-4" />
            <input
              type="file"
              aria-label="Change profile photo"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={isPending}
              onChange={(event) => {
                handlePhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-3 text-lg font-semibold">
          {account.first_name} {account.last_name}
        </p>
        <p className="text-muted-foreground text-sm">{profile.speciality}</p>
        <p className="mt-1 text-xs font-medium text-emerald-600">
          Verified Provider
        </p>
      </div>
    </SettingsCard>
  );
}

function ProfileForm({ account, profile }: PanelProps) {
  const { data: specialities = [] } = useSpecialities();
  const { mutate: updateProfessional, isPending } = useUpdateProfessional();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      firstName: account.first_name,
      lastName: account.last_name,
      email: account.email,
      phone: account.profile.phone ?? "",
      specialityId: profile.speciality_id,
      years: String(profile.years_of_experience),
      fee: String(profile.consultation_fee),
      about: profile.about ?? "",
    },
    validationSchema: schema,
    onSubmit: (values) =>
      updateProfessional({
        account: {
          first_name: values.firstName.trim(),
          last_name: values.lastName.trim(),
          phone: values.phone.trim() || undefined,
        },
        profile: {
          speciality_id: values.specialityId,
          license_number: profile.license_number,
          consultation_type: profile.consultation_type,
          years_of_experience: Number(values.years),
          consultation_fee: Number(values.fee),
          about: values.about.trim(),
        },
      }),
  });

  return (
    <SettingsCard
      title="Personal information"
      description="Patients see your name, specialty, price and biography."
    >
      <form noValidate onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            formik={formik}
            name="firstName"
            label="First name"
            autoComplete="given-name"
          />
          <FormInput
            formik={formik}
            name="lastName"
            label="Last name"
            autoComplete="family-name"
          />
          <FormInput
            formik={formik}
            name="email"
            label="Email address"
            type="email"
            disabled
          />
          <FormInput
            formik={formik}
            name="phone"
            label="Phone number"
            type="tel"
            autoComplete="tel"
          />
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="field-speciality"
              className="block text-sm font-medium"
            >
              Specialization
            </label>
            <Select
              value={formik.values.specialityId}
              onValueChange={(value) =>
                void formik.setFieldValue("specialityId", value)
              }
            >
              <SelectTrigger
                id="field-speciality"
                className="w-full data-[size=default]:h-10"
              >
                <SelectValue placeholder={profile.speciality} />
              </SelectTrigger>
              <SelectContent position="popper">
                {specialities.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <FormInput
            formik={formik}
            name="years"
            label="Years of experience"
            inputMode="numeric"
          />
          <FormInput
            formik={formik}
            name="fee"
            label="Consultation price (₦)"
            inputMode="decimal"
          />
          <FormInput
            formik={formik}
            name="about"
            label="Professional biography"
            multiline
            className="sm:col-span-2"
          />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="submit"
            className="h-10 px-4"
            disabled={!formik.dirty}
            isLoading={isPending}
          >
            Save Changes
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 px-4"
            disabled={!formik.dirty}
            onClick={() => formik.resetForm()}
          >
            Reset
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}
