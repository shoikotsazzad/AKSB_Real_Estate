// Privacy and Terms text. Generic and factual; review with the client before launch.

type Section = { heading: string; body: string };

export const privacy: Section[] = [
  { heading: "Information we collect", body: "When you send an enquiry we collect your name, phone number, email address, the project you are interested in and your message." },
  { heading: "How we use it", body: "We use these details only to reply to your enquiry and arrange site visits. We do not sell or share them with third parties." },
  { heading: "How it is stored", body: "Enquiries are stored securely for our sales team and emailed to our office inbox. You can ask us to delete your details at any time." },
  { heading: "Maps", body: "Project maps use OpenStreetMap map tiles. Your browser loads these tiles directly from the map provider." },
  { heading: "Contact", body: "To ask about or remove your information, contact us using the details on our Contact page." },
];

export const terms: Section[] = [
  { heading: "Website use", body: "Content on this website is for general information and may change without notice." },
  { heading: "Project details", body: "Sizes, storeys, handover and launch dates, features and images are indicative and may change. Please confirm all details with our sales team before booking." },
  { heading: "Bookings", body: "Bookings, payments and allotments are governed only by the signed agreement between the buyer and AKSB Properties Ltd." },
  { heading: "Contact", body: "For questions about these terms, contact us using the details on our Contact page." },
];
