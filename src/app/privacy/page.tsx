import InfoPageLayout from "@/components/InfoPageLayout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Read the Uniguess privacy policy to learn how browser-based game progress, maps, and advertising are handled.",
  path: "/privacy/",
});

export default function PrivacyPage() {
  return (
    <InfoPageLayout eyebrow="Your data, simply explained" title="Privacy policy">
      <p><strong className="text-slate-100">Last updated: November 29, 2026.</strong></p>
      <h2 className="text-lg font-semibold text-[#49465b]">Information stored in your browser</h2>
      <p>Uniguess stores your daily guesses and streak in your browser&apos;s local storage. This information is used to remember your game progress between visits. It is not sent to Uniguess servers. You can remove it by clearing this site&apos;s browser storage.</p>
      <h2 className="text-lg font-semibold text-[#49465b]">Maps and third parties</h2>
      <p>The map is provided using CARTO tiles and OpenStreetMap data. Loading the map may share standard connection information, such as your IP address and browser details, with those providers. See the <a className="text-[#718c78] underline underline-offset-4" href="https://carto.com/privacy/" rel="noreferrer" target="_blank">CARTO privacy policy</a> and <a className="text-[#718c78] underline underline-offset-4" href="https://wiki.osmfoundation.org/wiki/Privacy_Policy" rel="noreferrer" target="_blank">OpenStreetMap Foundation privacy policy</a>.</p>
      <h2 className="text-lg font-semibold text-[#49465b]">Advertising</h2>
      <p>When advertising is enabled, Google AdSense and its partners may use cookies or similar technologies to serve, measure, and personalize ads. These third parties may collect information about your visits to this and other websites. You can learn more about <a className="text-[#718c78] underline underline-offset-4" href="https://policies.google.com/technologies/ads" rel="noreferrer" target="_blank">Google&apos;s advertising technologies</a> and manage ad personalization in your Google account.</p>
      <h2 className="text-lg font-semibold text-[#49465b]">Contact</h2>
      <p>Questions about this policy? Email <a className="text-[#718c78] underline underline-offset-4" href="mailto:zvfoote@gmail.com">zvfoote@gmail.com</a>.</p>
    </InfoPageLayout>
  );
}
