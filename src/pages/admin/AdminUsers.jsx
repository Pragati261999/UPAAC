import { useLoaderData, useRouter } from "@/lib/router";
import { PageHeader, EmptyState } from "@/components/admin/ui";
import AddUserDialog from "@/components/admin/AddUserDialog";
import UsersPanel from "@/components/admin/UsersPanel";
import { listPortalUsers } from "@/lib/portal-auth-fns";

export async function adminUsersLoader() {
  return listPortalUsers();
}

export default function AdminUsers() {
  const users = useLoaderData();
  const router = useRouter();
  return (
    <div>
      <PageHeader
        title="Users & Roles"
        description="Create accounts, assign portal roles (Super Admin, Admin, Member) and activate or deactivate access. New accounts get the default password Upaac@123. Super Admin accounts are protected."
        action={<AddUserDialog onCreated={() => router.invalidate()} />}
      />
      {users.length === 0 ? (
        <EmptyState title="No users yet" hint="Invite the first user with the Add User button." />
      ) : (
        <UsersPanel users={users} onChanged={() => router.invalidate()} />
      )}
    </div>
  );
}
