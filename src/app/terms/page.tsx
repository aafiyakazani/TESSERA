export const metadata = { title: "Terms and privacy" };

/** Plain-language terms and privacy notice. It describes what this software actually does. */
export default function TermsPage() {
  return (
    <article className="max-w-2xl space-y-4">
      <h1 className="text-5xl">Terms and privacy</h1>
      <p className="text-muted">Last updated 30 November 2026. This is a plain-language summary of how Tessera works and what happens to your information. It is not legal advice.</p>

      <h2 className="pt-4 text-3xl">What Tessera is</h2>
      <p>Tessera helps clients describe a project, find freelancers who fit, and work together with fewer surprises. It is a meeting place: Tessera does not employ freelancers, does not take part in the agreements you make, and does not process payments. Prices, timelines and what counts as finished are agreed between the client and the freelancer.</p>

      <h2 className="pt-4 text-3xl">Using Tessera</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>You are responsible for the accuracy of what you post, including your profile, briefs, proposals and messages.</li>
        <li>Only upload files you have the right to share. Do not upload anything unlawful or harmful.</li>
        <li>Do not harass, mislead or impersonate other people, and do not try to access accounts or data that are not yours.</li>
        <li>Keep your password private. You can end all your sessions by changing your password.</li>
        <li>We may remove content or close an account that breaks these rules.</li>
      </ul>

      <h2 className="pt-4 text-3xl">Your content</h2>
      <p>What you write and upload stays yours. You let Tessera store and show it to the people it is meant for, so the service can work. Project files and chat attachments can be opened only by the client and the hired freelancer on that project. Resumes can be opened only by you and by clients you have invited or applied to. Avatars and portfolio pieces can be seen by other signed-in people.</p>

      <h2 className="pt-4 text-3xl">Matching and AI</h2>
      <p>Match scores are calculated from the information on profiles and project briefs: skills, experience, budget and availability. They are guidance, not a guarantee of fit or quality. Scope-change flags and mini-quotes are suggestions to help the two of you talk, not a ruling.</p>
      <p>Where the operator has turned on AI features, the text of a brief, a proposal draft, or a project message may be sent to an AI provider (Anthropic) to produce a structured brief, a match explanation or a scope check. When AI is not turned on, simple built-in rules do the same jobs and nothing is sent anywhere.</p>

      <h2 className="pt-4 text-3xl">What we store</h2>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Your name, email address and a salted hash of your password (never the password itself).</li>
        <li>Your profile, projects, proposals, messages, files you upload, and a short activity history.</li>
        <li>Sessions: so you stay signed in, we keep a hashed session token for up to 30 days, and your browser keeps one cookie that is needed for sign-in.</li>
        <li>Your theme and sound preference, kept in your own browser only.</li>
      </ul>
      <p>We do not use advertising or analytics trackers, and we do not sell your information.</p>

      <h2 className="pt-4 text-3xl">Email</h2>
      <p>We email you only for things you ask for or that the account needs: confirming your address and resetting your password.</p>

      <h2 className="pt-4 text-3xl">Demo accounts</h2>
      <p>“Try the demo” creates a temporary account with sample data. It is hidden from other people, uses made-up information, and is deleted automatically after 24 hours. Profiles and projects marked “Sample” are fictional.</p>

      <h2 className="pt-4 text-3xl">Keeping and deleting your data</h2>
      <p>You can change or remove your profile information, files and projects at any time from your account. To have your whole account deleted, ask the person who runs this site. Backups kept by our hosting providers may hold copies for a short time afterwards.</p>

      <h2 className="pt-4 text-3xl">Changes</h2>
      <p>If these terms change in a way that matters, the date at the top changes too. Using Tessera after that means you accept the new version.</p>
    </article>
  );
}
