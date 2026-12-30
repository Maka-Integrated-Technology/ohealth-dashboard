import { useParams } from "react-router";
import { useOrder, useUpdateOrder } from "~/features/pharmacy/hooks";
import type { OrderStatus } from "~/features/pharmacy/types";
import { formatNaira } from "~/lib/utils/format";
import { RequestDetails } from "../../_sections/request-details";
import { RequestLoading } from "../../_sections/request-loading";

const FLOW: OrderStatus[] = ["new", "processing", "ready", "delivered"];
const STEP_LABELS = ["Received", "Processing", "Ready", "Delivered"];
const NEXT_LABELS = [
  "Proceed with order",
  "Mark as ready",
  "Mark as delivered",
];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { data, isError } = useOrder(id);
  const { mutate: updateOrder, isPending } = useUpdateOrder();

  if (!data) return <RequestLoading isError={isError} what="this order" />;

  const rejected = data.status === "rejected";
  const position = FLOW.indexOf(data.status);
  const nextStatus = rejected ? undefined : FLOW[position + 1];

  return (
    <RequestDetails
      noun="Order"
      back={{ to: "/pharmacy/orders", label: "Back to Orders" }}
      record={data}
      steps={
        rejected
          ? [
              { label: "Received", state: "done" },
              { label: "Rejected", state: "done" },
            ]
          : STEP_LABELS.map((label, index) => ({
              label,
              state:
                index < position || data.status === "delivered"
                  ? "done"
                  : index === position
                    ? "current"
                    : "upcoming",
            }))
      }
      extra={[
        ["Fulfilment", data.fulfilment === "pickup" ? "Pickup" : "Delivery"],
        ["Order total", formatNaira(data.total)],
      ]}
      primaryLabel={nextStatus && NEXT_LABELS[position]}
      canReject={data.status === "new"}
      isPending={isPending}
      onPrimary={() =>
        nextStatus && updateOrder({ id: data.id, status: nextStatus })
      }
      onReject={(rejectionReason, close) =>
        updateOrder(
          { id: data.id, status: "rejected", rejectionReason },
          { onSuccess: close }
        )
      }
      onClarify={(clarification, close) =>
        updateOrder({ id: data.id, clarification }, { onSuccess: close })
      }
    />
  );
}
