import { redirect } from "next/navigation";

/** Common alternative address for the chat list. */
export default function Page() {
  redirect("/messages");
}
