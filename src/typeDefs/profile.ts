import type { StaticImageData } from "next/image";

export type Education = {
  title: string;
  grade: string;
  logo: string;
  institution: string;
  link: string;
  start: string; // "Mar 2022"
  end: string;   // "Present" or "Aug 2024"
  bullets: string[];
  certificate?: string; // URL or path to certificate PDF
  tech: string[];
}

export type Certification = {
  name: string;
  image: string; // URL or path to logo image
  certificate?: string; // URL or path to certificate PDF
  issuer: string;
  link?: string;
  issueDate: string; // "2023-08"
  tech: string[];
}

export type Experience = {
  company: string;
  logo: string; // URL or path to logo image
  role: string;
  start: string; // "Mar 2022"
  end: string;   // "Present" or "Aug 2024"
  bullets: ExperienceBullet[];
  tech: string[];
  link?: string;
  poster?: string;
  promotions?: Promotion[];
};

// Rendered like the CV: bold "label:" followed by plain text.
export type ExperienceBullet = {
  label: string;
  text: string;
};

export type Promotion = {
  from: string;
  to: string;
  date: string;
};

export type Project = {
  name: string;
  logo?: string;
  description: string;
  bullets?: string[];
  tech: string[];
  // Import the image file: the build reads its width and height, so the page can
  // reserve the photo's space before it loads and nothing shifts mid-scroll.
  photo?: StaticImageData;
  video?: string;
  embed?: string;
  repo?: string;
  about?: string;
};

export type TechCategory = {
  title: string;
  techList: string[];
}
