import { AccountForm } from "@/components/settings/AccountForm";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const { role, user } = await getCurrentUser();
  return (
    <div>
      <h1 className="text-5xl">Account settings</h1>
      <p className="mt-2 mb-8 text-muted">Your sign-in details. Profile information lives under Edit Profile.</p>
      <AccountForm name={user.name} email={user.email} role={role} />
    </div>
  );
}
