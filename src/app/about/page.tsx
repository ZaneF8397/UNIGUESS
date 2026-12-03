import InfoPageLayout from "@/components/InfoPageLayout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Learn how Uniguess works: a free daily campus landmark guessing game with map guesses, distance clues, and color hints.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <InfoPageLayout eyebrow="The daily campus puzzle" title="About Uniguess">
      <p>Uniguess is a free daily guessing game for people who love exploring campuses. Each campus has a new hidden landmark every day, shared by every player on that campus.</p>
      <h2 className="text-lg font-semibold text-[#49465b]">How it works</h2>
      <p>Choose a campus, then guess a landmark by selecting its outline on the map or searching its name. Each guess shows how far away you are and a color hint: colder colors mean you are farther away; warmer colors mean you are getting close. Find the hidden landmark to complete the day&apos;s puzzle.</p>
      <p>Want to keep playing? Use Practice mode for unlimited rounds with a random NC State building as the target.</p>
      <p>Your progress is saved in your browser so you can return to the same puzzle later. A new daily puzzle becomes available each day.</p>
      <p>NC State building outlines are adapted from OpenStreetMap data, with attribution on the map. Campus maps are for play and are not intended for navigation or surveying.</p>
    </InfoPageLayout>
  );
}
