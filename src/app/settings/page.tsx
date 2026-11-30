import { AccountForm } from "@/components/settings/AccountForm";
import { ResendVerification } from "@/components/ResendVerification";
import { getCurrentUser } from "@/lib/session";
import { emailStatusFor } from "@/lib/verification";

export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const { role, user } = await getCurrentUser();
  const emailStatus = emailStatusFor(user); // null when this site does not require confirmation: then say nothing
  return (
    <div>
      <h1 className="text-5xl">Account settings</h1>
      <p className="mt-2 mb-8 text-muted">Your sign-in details. Profile information lives under Edit Profile.</p>
      {emailStatus && (
        <div className="card mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 p-5 text-sm" aria-label="Email confirmation">
          <span className={`chip ${emailStatus.verified ? "chip-accent" : ""}`}>{emailStatus.verified ? "Email confirmed" : "Email not confirmed"}</span>
          <span className="text-muted">{emailStatus.message}</span>
          {!emailStatus.verified && <ResendVerification />}
        </div>
      )}
      <AccountForm name={user.name} email={user.email} role={role} />
    </div>
  );
}
