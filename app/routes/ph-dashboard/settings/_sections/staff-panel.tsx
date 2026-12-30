import { useState } from "react";
import { SettingsCard } from "~/components/settings/settings-card";
import { DataTable } from "~/components/shared/data-table";
import { FilterSelect, SearchField } from "~/components/shared/list-filters";
import { StatusPill } from "../../_sections/_primitives";
import type { SettingsFormProps } from "../../_sections/pharmacy-forms";

export function StaffPanel({ settings }: SettingsFormProps) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const roles = [...new Set(settings.staff.map((member) => member.role))];
  const members = settings.staff.filter(
    (member) =>
      (!role || member.role === role) &&
      (!status || member.status === status) &&
      `${member.name} ${member.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <SettingsCard
      title="Team access"
      description="People who can use this pharmacy's dashboard."
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <SearchField
          value={search}
          placeholder="Search staff"
          onCommit={setSearch}
        />
        <FilterSelect
          label="All roles"
          value={role}
          options={roles.map((value) => ({ value, label: value }))}
          onChange={setRole}
        />
        <FilterSelect
          label="All statuses"
          value={status}
          options={[
            { value: "active", label: "Active" },
            { value: "invited", label: "Invitation pending" },
          ]}
          onChange={setStatus}
        />
      </div>
      <DataTable
        label="Team members"
        rows={members}
        rowKey={(member) => member.id}
        emptyMessage="No staff match your filters."
        columns={[
          {
            header: "Name",
            cell: (member) => (
              <>
                <span className="block font-medium">{member.name}</span>
                <span className="text-muted-foreground text-xs">
                  {member.email}
                </span>
              </>
            ),
          },
          { header: "Role", cell: (member) => member.role },
          {
            header: "Status",
            cell: (member) => <StatusPill status={member.status} />,
          },
          { header: "Last active", cell: (member) => member.lastActive },
        ]}
      />
    </SettingsCard>
  );
}
