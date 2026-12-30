import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Button } from "~/components/ui/button";
import { FieldError } from "./field-error";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Switch } from "~/components/ui/switch";

interface FollowUpFormValues {
  followUpDate: string;
  consultationType: string;
  sendReminder: boolean;
}

const initialValues: FollowUpFormValues = {
  followUpDate: "",
  consultationType: "",
  sendReminder: true,
};

const validationSchema = Yup.object({
  followUpDate: Yup.string().trim().required("Follow-up date is required"),
  consultationType: Yup.string()
    .trim()
    .required("Consultation type is required"),
  sendReminder: Yup.boolean(),
});

interface FollowUpTabProps {
  onSchedule: (values: FollowUpFormValues) => Promise<boolean>;
}

export function FollowUpTab({ onSchedule }: FollowUpTabProps) {
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={async (values, { resetForm }) => {
        if (await onSchedule(values)) resetForm();
      }}
    >
      {({
        values,
        handleChange,
        setFieldValue,
        handleSubmit,
        isSubmitting,
      }) => (
        <Form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-foreground text-sm font-medium">
            Schedule Follow-up
          </p>

          <div className="space-y-2">
            <Label htmlFor="followUpDate">Follow-up Date</Label>
            <Input
              id="followUpDate"
              name="followUpDate"
              type="date"
              value={values.followUpDate}
              onChange={handleChange}
            />
            <FieldError name="followUpDate" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="consultationType">Consultation Type</Label>
            <Input
              id="consultationType"
              name="consultationType"
              value={values.consultationType}
              onChange={handleChange}
            />
            <FieldError name="consultationType" />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="sendReminder">Send reminder to patient</Label>
            <Switch
              id="sendReminder"
              checked={values.sendReminder}
              onCheckedChange={(checked) =>
                setFieldValue("sendReminder", checked)
              }
            />
          </div>

          <Button type="submit" isLoading={isSubmitting} className="w-full p-6">
            Schedule Follow-up
          </Button>
        </Form>
      )}
    </Formik>
  );
}
