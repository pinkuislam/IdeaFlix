"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";

import { updateUserPlan, type UpdatePlanState } from "@/lib/admin/actions";
import { PLAN_OPTIONS } from "@/lib/admin/schema";
import { DEFAULT_PLAN_LIMITS } from "@/lib/billing/plans";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { AdminUser } from "@/lib/admin/queries";
import type { Plan } from "@/types/database";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PlanEditor({ user }: { user: AdminUser }) {
  const [state, formAction, pending] = useActionState<
    UpdatePlanState,
    FormData
  >(updateUserPlan, undefined);
  const [limit, setLimit] = useState(user.monthly_generation_limit);

  function handlePlanChange(nextPlan: Plan) {
    setLimit(DEFAULT_PLAN_LIMITS[nextPlan]);
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="userId" value={user.id} />
      <div className="min-w-[7rem]">
        <label className="mb-1 block text-xs text-muted-foreground">Plan</label>
        <Select
          name="plan"
          defaultValue={user.plan}
          className="h-9 capitalize"
          onChange={(event) => handlePlanChange(event.target.value as Plan)}
        >
          {PLAN_OPTIONS.map((plan) => (
            <option key={plan} value={plan} className="capitalize">
              {plan}
            </option>
          ))}
        </Select>
      </div>
      <div className="w-24">
        <label className="mb-1 block text-xs text-muted-foreground">Limit</label>
        <Input
          name="monthlyGenerationLimit"
          type="number"
          min={0}
          value={limit}
          onChange={(event) => setLimit(Number(event.target.value))}
          className="h-9"
        />
      </div>
      <Button type="submit" size="sm" disabled={pending} className="h-9">
        {pending ? <Loader2 className="animate-spin" /> : "Save"}
      </Button>
      {state?.ok === false ? (
        <p className="w-full text-xs text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}

interface UsersTableProps {
  users: AdminUser[];
}

export function UsersTable({ users }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No users found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Plan</th>
            <th className="px-4 py-3 font-medium">This month</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium">Manage limits</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {users.map((user) => (
            <tr key={user.id} className="align-top">
              <td className="px-4 py-3">
                <p className="font-medium">{user.full_name ?? "—"}</p>
                <p className="text-xs text-muted-foreground">
                  {user.email ?? user.id.slice(0, 8)}
                </p>
              </td>
              <td className="px-4 py-3">
                <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                  {user.role}
                </Badge>
              </td>
              <td className="px-4 py-3 capitalize">{user.plan}</td>
              <td className="px-4 py-3 tabular-nums">
                {user.monthlyGenerations} / {user.limitLabel}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDate(user.created_at)}
              </td>
              <td className="px-4 py-3">
                <PlanEditor user={user} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
