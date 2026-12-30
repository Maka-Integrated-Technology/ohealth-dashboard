import { useNavigate, useParams } from "react-router";
import {
  usePrescription,
  useUpdatePrescription,
} from "~/features/pharmacy/hooks";
import { RequestDetails } from "../../_sections/request-details";
import { RequestLoading } from "../../_sections/request-loading";

export default function PrescriptionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isError } = usePrescription(id);
  const { mutate: updatePrescription, isPending } = useUpdatePrescription();

  if (!data)
    return <RequestLoading isError={isError} what="this prescription" />;

  const underReview = data.status === "under_review";
  const accepted = data.status === "accepted";

  return (
    <RequestDetails
      noun="Prescription"
      back={{ to: "/pharmacy/prescriptions", label: "Back to Prescriptions" }}
      record={data}
      steps={[
        { label: "Received", state: "done" },
        { label: "Under Review", state: underReview ? "current" : "done" },
        {
          label: underReview
            ? "Accepted/Rejected"
            : accepted
              ? "Accepted"
              : "Rejected",
          state: underReview ? "upcoming" : "done",
        },
      ]}
      primaryLabel={
        underReview
          ? "Accept prescription"
          : accepted
            ? "View orders"
            : undefined
      }
      canReject={underReview}
      note={
        underReview
          ? "Once accepted, you can proceed with order fulfilment."
          : undefined
      }
      isPending={isPending}
      onPrimary={() =>
        accepted
          ? void navigate("/pharmacy/orders")
          : updatePrescription({ id: data.id, status: "accepted" })
      }
      onReject={(rejectionReason, close) =>
        updatePrescription(
          { id: data.id, status: "rejected", rejectionReason },
          { onSuccess: close }
        )
      }
      onClarify={(clarification, close) =>
        updatePrescription({ id: data.id, clarification }, { onSuccess: close })
      }
    />
  );
}
