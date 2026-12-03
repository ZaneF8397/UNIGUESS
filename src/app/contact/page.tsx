import InfoPageLayout from "@/components/InfoPageLayout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact",
  description:
    "Contact Uniguess with feedback, landmark corrections, or suggestions for another university campus game.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <InfoPageLayout eyebrow="We'd love to hear from you" title="Contact">
      <p>Have an idea, spotted a campus landmark that needs an update, or want to suggest a campus for a future puzzle?</p>
      <p>Send a note to <a className="text-[#718c78] underline underline-offset-4" href="mailto:zvfoote@gmail.com">zvfoote@gmail.com</a>. Include the campus and landmark name if you are reporting a correction.</p>
      <p>Uniguess is a small independent project. We appreciate your patience while we work through messages.</p>
    </InfoPageLayout>
  );
}
