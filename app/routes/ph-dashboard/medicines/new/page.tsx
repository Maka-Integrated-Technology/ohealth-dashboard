import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { useSaveMedicine } from "~/features/pharmacy/hooks";
import { PageContainer, PageHeader } from "../../_sections/_primitives";
import { MedicineForm } from "../_sections/medicine-form";

export default function NewMedicinePage() {
  const navigate = useNavigate();
  const { mutate: saveMedicine, isPending } = useSaveMedicine();
  const goBack = () => void navigate("/pharmacy/medicines");

  return (
    <PageContainer>
      <PageHeader
        back={{ to: "/pharmacy/medicines", label: "Back" }}
        title="Add New Medicine"
        description="Fill in the details to add a new medicine to the catalog. Mark prescription requirements accurately."
      />
      <MedicineForm
        wide
        onSubmit={(values) => saveMedicine({ values }, { onSuccess: goBack })}
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-10 sm:w-40"
            onClick={goBack}
          >
            Cancel
          </Button>
          <Button type="submit" className="h-10 sm:w-40" isLoading={isPending}>
            Save
          </Button>
        </div>
      </MedicineForm>
    </PageContainer>
  );
}
