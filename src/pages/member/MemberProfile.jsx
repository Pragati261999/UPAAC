import { useLoaderData, useRouter } from "@/lib/router";
import { PageHeader } from "@/components/admin/ui";
import MemberProfilePanel from "@/components/member/MemberProfilePanel";
import { getMyProfile } from "@/lib/portal-auth-fns";

export async function memberProfileLoader() {
  return getMyProfile();
}

export default function MemberProfile() {
  const data = useLoaderData();
  const router = useRouter();
  return (
    <div>
      <PageHeader
        title="My Profile"
        description="View and update your own profile, membership details and recent sign-in history."
      />
      <MemberProfilePanel data={data} onChanged={() => router.invalidate()} />
    </div>
  );
}
