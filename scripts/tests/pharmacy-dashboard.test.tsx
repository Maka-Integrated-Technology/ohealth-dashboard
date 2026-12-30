import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { JSDOM } from "jsdom";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});

Object.defineProperty(dom.window, "PointerEvent", {
  configurable: true,
  value: dom.window.MouseEvent,
});

for (const name of [
  "window",
  "document",
  "navigator",
  "Element",
  "HTMLElement",
  "HTMLButtonElement",
  "HTMLFormElement",
  "Event",
  "EventTarget",
  "CustomEvent",
  "MouseEvent",
  "PointerEvent",
  "MutationObserver",
  "Node",
  "NodeFilter",
  "getComputedStyle",
]) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: name === "window" ? dom.window : dom.window[name as keyof Window],
  });
}

Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
  configurable: true,
  value: true,
  writable: true,
});

const { cleanup, fireEvent, render, screen, within, waitFor } =
  await import("@testing-library/react");

const [
  { default: MainNavbar },
  { default: PharmacyDashboard },
  { EmptyDashboard },
  { OverviewDashboard },
  { default: PhDashboardLayout },
  { UserMenu },
] = await Promise.all([
  import("../../app/components/shared/navbar"),
  import("../../app/routes/ph-dashboard/page"),
  import("../../app/routes/ph-dashboard/_sections/empty-dashboard"),
  import("../../app/routes/ph-dashboard/_sections/overview-dashboard"),
  import("../../app/routes/ph-dashboard/layout"),
  import("../../app/components/shared/user-menu"),
]);

afterEach(() => cleanup());

function withAccount(children: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, refetchOnMount: false } },
  });
  client.setQueryData(["pharmacy", "notifications"], []);
  client.setQueryData(["pharmacy", "overview"], {
    stats: {
      totalMedicines: 0,
      pendingOrders: 0,
      prescriptionsFilled: 0,
      complianceScore: 0,
    },
    recentOrders: [],
    inventoryAlerts: [],
  });
  client.setQueryData(["auth", "me"], {
    address: null,
    account_context: {
      active_organization_id: "org-1",
      account: { first_name: "Jane", last_name: "Doe" },
      personas: [],
      professional: null,
      memberships: [
        {
          organization_id: "org-1",
          organization_type: "pharmacy",
          organization_name: "MedPlus",
          organization_verification_status: "approved",
          organization_is_active: true,
          role: "owner",
          status: "active",
          permission_overrides: [],
        },
      ],
      capabilities: [],
    },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

test("pharmacy overview shows orders and links them to their details", () => {
  render(
    <MemoryRouter>
      <OverviewDashboard
        name="MedPlus Pharmacy"
        overview={{
          stats: {
            totalMedicines: 12,
            pendingOrders: 3,
            prescriptionsFilled: 7,
            complianceScore: 98,
          },
          recentOrders: [
            {
              id: "ORD-1",
              status: "new",
              fulfilment: "pickup",
              total: 4500,
              date: new Date().toISOString(),
              notes: "",
              patient: {
                name: "Sandra John",
                age: 34,
                gender: "Female",
                phone: "",
              },
              professional: { name: "", speciality: "", clinic: "", phone: "" },
              medicines: [
                {
                  name: "Amoxicillin",
                  genericName: "",
                  quantity: "",
                  requirement: "",
                },
              ],
            },
          ],
          inventoryAlerts: [],
        }}
      />
    </MemoryRouter>
  );

  assert.ok(
    screen.getByRole("heading", { name: "Welcome back, MedPlus Pharmacy" })
  );
  assert.equal(
    screen.getByRole("link", { name: "ORD-1" }).getAttribute("href"),
    "/pharmacy/orders/ORD-1"
  );
  assert.ok(screen.getByText("Every medicine is well stocked."));
});

test("a pharmacy with no records sees the empty dashboard", () => {
  render(<EmptyDashboard name="MedPlus Pharmacy" />);

  assert.ok(
    screen.getByRole("heading", {
      name: /Good (morning|afternoon|evening), MedPlus Pharmacy/,
    })
  );

  assert.ok(screen.getByText("Verified Account"));

  const statistics = screen.getByRole("region", {
    name: "Pharmacy statistics",
  });

  for (const label of [
    "New Orders",
    "Total Medicines",
    "Prescriptions Fulfilled",
    "Pending Orders",
  ]) {
    assert.ok(within(statistics).getByText(label));
  }

  assert.ok(screen.getByRole("heading", { name: "INVENTORY" }));
  assert.ok(screen.getByText("No Available Medicines"));

  assert.ok(screen.getByRole("heading", { name: "ORDERS" }));
  assert.ok(screen.getByText("No Orders yet"));

  assert.ok(screen.getByLabelText("Recent activity"));
  assert.ok(screen.getByText(/Verification is successful/));

  assert.ok(screen.getByText(/Awaiting Verification/));
});

test("pharmacy shell renders its navigation, notifications, profile and theme switch", () => {
  render(
    withAccount(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<PhDashboardLayout />}>
            <Route index element={<PharmacyDashboard />} />
          </Route>
        </Routes>
      </MemoryRouter>
    )
  );

  for (const label of [
    "Dashboard",
    "Medicines",
    "Prescriptions",
    "Earnings",
    "Orders",
    "Notifications",
    "Reports and Analytics",
    "Pharmacy Profile",
    "Settings",
  ]) {
    assert.ok(
      screen.getAllByRole("link", { name: label }).length > 0,
      `Expected ${label} navigation link to be present`
    );
  }

  assert.ok(screen.getByRole("button", { name: "Open notifications" }));

  assert.ok(
    screen.getByRole("button", {
      name: /Jane Doe.*Pharmacy/,
    })
  );

  assert.ok(screen.getByRole("switch"));
});

test("default navbar behavior retains the theme switch", () => {
  render(
    <MemoryRouter>
      <MainNavbar portal="Dashboard" />
    </MemoryRouter>
  );

  assert.ok(screen.getByRole("switch"));
});

test("pharmacy notifications trigger opens the notifications panel", async () => {
  render(
    withAccount(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<PhDashboardLayout />}>
            <Route index element={<PharmacyDashboard />} />
          </Route>
        </Routes>
      </MemoryRouter>
    )
  );

  const trigger = screen.getByRole("button", {
    name: "Open notifications",
  });

  assert.equal(trigger.getAttribute("data-state"), "closed");

  fireEvent.click(trigger);

  await waitFor(() => {
    assert.equal(trigger.getAttribute("data-state"), "open");
  });

  assert.ok(screen.getByText("NOTIFICATIONS"));
});

test("pharmacy profile trigger opens the profile menu and logout confirmation", async () => {
  render(
    withAccount(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<PhDashboardLayout />}>
            <Route index element={<PharmacyDashboard />} />
          </Route>
        </Routes>
      </MemoryRouter>
    )
  );

  const trigger = screen.getByRole("button", {
    name: /Jane Doe.*Pharmacy/,
  });

  fireEvent.pointerDown(trigger, {
    button: 0,
    ctrlKey: false,
    pointerType: "mouse",
  });

  await waitFor(() => {
    assert.ok(screen.getByRole("menuitem", { name: "Profile" }));
  });

  fireEvent.click(screen.getByRole("menuitem", { name: "Logout" }));

  await waitFor(() => {
    assert.ok(screen.getByRole("heading", { name: "Log out?" }));
  });

  assert.ok(screen.getByRole("button", { name: "Stay signed in" }));
  assert.ok(screen.getByRole("button", { name: "Log out" }));
});

test("default UserMenu variant retains initials and logout confirmation", async () => {
  render(
    withAccount(
      <MemoryRouter>
        <UserMenu name="John Doe" role="Medical Professional" initials="JD" />
      </MemoryRouter>
    )
  );

  const trigger = screen.getByRole("button", {
    name: /John Doe.*Medical Professional/,
  });

  assert.ok(within(trigger).getByText("JD"));

  fireEvent.pointerDown(trigger, {
    button: 0,
    ctrlKey: false,
    pointerType: "mouse",
  });
  await waitFor(() => {
    assert.ok(screen.getByRole("menuitem", { name: "Profile" }));
  });

  fireEvent.click(screen.getByRole("menuitem", { name: "Logout" }));

  await waitFor(() => {
    assert.ok(screen.getByRole("heading", { name: "Log out?" }));
  });
});
