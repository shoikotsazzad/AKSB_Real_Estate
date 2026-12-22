import { getContent } from "@/lib/repo/content";
import { abs } from "@/lib/seo";
import { STATUS_LABEL, locationName, sizeRange, sortByOrder } from "@/lib/format";

/**
 * /llms.txt: a plain-text summary of the company and its projects for AI search tools
 * (ChatGPT, Perplexity, Google AI answers). Built from the same content as the site, so it stays current.
 */
export async function GET() {
  const content = await getContent();
  const { settings, pages } = content;
  const c = settings.contact;
  const projects = sortByOrder(content.projects.filter((p) => !p.isSample));
  const line = (p: (typeof projects)[number]) =>
    `- [${p.name}](${abs(`/projects/${p.slug}`)}): ${STATUS_LABEL[p.status]} apartment project in ${locationName(content, p.locationId)}, Dhaka. ${sizeRange(p)}, ${p.storeys} storeys, ${p.dateLabel === "launch" ? "launch" : "handover"} ${p.date}.`;

  const body = `# ${settings.companyName}

> ${settings.companyName} is a real estate developer in Dhaka, Bangladesh. ${settings.tagline.replace(/^Trusted Real Estate Developer in Dhaka,?\s*/i, "Trusted, ")}

${pages.about.sub}

## Contact
- Head office: ${c.address}
- Phone / WhatsApp: ${c.phone}
- Email: ${c.email}
- Office hours: ${c.hours}

## Projects
${projects.map(line).join("\n")}

## Pages
- [Home](${abs("/")}): overview, featured projects, customer reviews and project map
- [All projects](${abs("/projects")}): ongoing, upcoming and completed projects with filters
- [About us](${abs("/about")}): company story and leadership
- [Contact](${abs("/contact")}): enquiry form, office map and site-visit booking
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
