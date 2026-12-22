import { useState, type ReactNode } from "react";
import { Building2, Pencil } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import { usePharmacySettings } from "~/features/pharmacy/hooks";
import {
  PageContainer,
  PageHeader,
  Panel,
  Pill,
} from "../_sections/_primitives";
import { formatTime } from "../_sections/hours";
import {
  BasicInfoForm,
  ContactForm,
  HoursForm,
} from "../_sections/pharmacy-forms";
import { RequestLoading } from "../_sections/request-loading";
import { ServicesForm } from "./_sections/services-form";

const FORMS = {
  basic: { title: "Basic Information", Form: BasicInfoForm },
  contact: { title: "Contact Information", Form: ContactForm },
  hours: { title: "Operating Hours", Form: HoursForm },
  services: { title: "Services", Form: ServicesForm },
};
type Section = keyof typeof FORMS;

function ProfileCard({
  section,
  onEdit,
  children,
}: {
  section: Section;
  onEdit: (section: Section) => void;
  children: ReactNode;
}) {
  const { title } = FORMS[section];
  return (
    <Panel className="p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <Button
          variant="outline"
          aria-label={`Edit ${title.toLowerCase()}`}
          onClick={() => onEdit(section)}
        >
          <Pencil /> Edit
        </Button>
      </div>
      {children}
    </Panel>
  );
}

function Details({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-3 text-sm">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="mt-0.5 font-medium break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function PharmacyProfilePage() {
  const { data, isError } = usePharmacySettings();
  const [editing, setEditing] = useState<Section | null>(null);

  if (!data) return <RequestLoading isError={isError} what="your profile" />;
  const form = editing && FORMS[editing];

  return (
    <PageContainer>
      <PageHeader
        title="Pharmacy Profile"
        description="What patients see about your pharmacy."
      />
      <Panel className="flex items-center gap-4 p-4 sm:p-5">
        <span className="bg-primary/10 text-primary flex size-16 shrink-0 items-center justify-center rounded-xl">
          <Building2 className="size-7" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{data.name}</p>
          <p className="text-muted-foreground text-sm">
            Pharmacy Administrator
          </p>
        </div>
      </Panel>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <ProfileCard section="basic" onEdit={setEditing}>
          <Details
            items={[
              ["Name", data.name],
              ["Description", data.description],
              ["Address", data.address],
              ["Delivery areas", data.deliveryCoverage],
            ]}
          />
        </ProfileCard>
        <ProfileCard section="contact" onEdit={setEditing}>
          <Details
            items={[
              ["Business phone", data.businessPhone],
              ["Support phone", data.supportPhone],
              ["Website", data.website],
              ["Email", data.businessEmail],
            ]}
          />
        </ProfileCard>
        <ProfileCard section="hours" onEdit={setEditing}>
          <ul className="space-y-2 text-sm">
            {data.hours.map((day) => (
              <li key={day.day} className="flex justify-between gap-3">
                <span>{day.day}</span>
                <span className="text-muted-foreground">
                  {day.open
                    ? `${formatTime(day.from)} – ${formatTime(day.to)}`
                    : "Closed"}
                </span>
              </li>
            ))}
          </ul>
        </ProfileCard>
        <ProfileCard section="services" onEdit={setEditing}>
          <div className="flex flex-wrap gap-2">
            {data.services.map((service) => (
              <Pill key={service} tone="blue">
                {service}
              </Pill>
            ))}
          </div>
        </ProfileCard>
      </div>

      {form && (
        <Dialog open onOpenChange={() => setEditing(null)}>
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-lg">
            <DialogTitle className="text-lg font-semibold">
              Edit {form.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Update your pharmacy profile.
            </DialogDescription>
            <form.Form settings={data} onDone={() => setEditing(null)} />
          </DialogContent>
        </Dialog>
      )}
    </PageContainer>
  );
}
