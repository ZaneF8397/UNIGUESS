import type { Metadata } from "next";
import type { CampusData } from "@/types/campus";

export const SITE_URL = "https://uniguess.app";
const socialImageURL = `${SITE_URL}/opengraph-image.png`;
const socialImageAlt =
  "Uniguess: a daily campus landmark guessing game for NC State, Duke, and UNC-Chapel Hill";

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = new URL(path, SITE_URL).toString();

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Uniguess",
      title,
      description,
      url,
      images: [
        {
          url: socialImageURL,
          width: 1200,
          height: 630,
          alt: socialImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: socialImageURL, alt: socialImageAlt }],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

const campusSearchDetails: Record<string, { title: string; searchName: string }> = {
  ncsu: {
    title: "NCSU Campus Guessing Game — Daily NC State Landmark Trivia",
    searchName: "NC State",
  },
  duke: {
    title: "Duke Campus Guessing Game — Daily Duke University Landmark Trivia",
    searchName: "Duke",
  },
  unc: {
    title: "UNC Campus Guessing Game — Daily Chapel Hill Landmark Trivia",
    searchName: "UNC-Chapel Hill",
  },
};

export function getCampusMetadata(campus: CampusData): Metadata {
  const details = campusSearchDetails[campus.id] ?? {
    title: `${campus.shortName} Campus Guessing Game — Daily ${campus.name} Landmark Trivia`,
    searchName: campus.name,
  };

  return createPageMetadata({
    title: details.title,
    absoluteTitle: true,
    description: `Play daily campus landmark trivia at ${details.searchName}. Explore ${campus.landmarks.length} mapped landmarks and use map guesses, distance clues, and color hints to find today's hidden landmark.`,
    path: `/${campus.id}/`,
  });
}
