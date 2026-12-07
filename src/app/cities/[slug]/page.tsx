import type { Metadata } from "next";
import Image from "next/image";
import { ActionButton } from "@/components/buttons/ActionButton";
import { notFound } from "next/navigation";
import { FinancePartners } from "@/components/common/FinancePartners";
import { FAQSection } from "@/components/price-list/FAQSection";
import { PageHero } from "@/components/common/PageHero";
import { ModelLeadSection } from "@/components/models-page/ModelLeadSection";
import { OtherModelsCarousel } from "@/components/models-page/OtherModelsCarousel";
import { cityList, describeInventory, findCity } from "@/data/cities";
import styles from "../Cities.module.css";

interface CityPageProps {
  params: Promise<{ slug: string }>;
}

const detailIconPaths = {
  masterplan: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15",
  location: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z",
  phone: "M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-1.5 2a13 13 0 0 1-7.5-7.5L9 8 7 3Z",
  email: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 2 9 6 9-6",
};

function DetailIcon({ icon }: { icon: keyof typeof detailIconPaths }) {
  return (
    <svg
      className={styles.detailIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={detailIconPaths[icon]} />
    </svg>
  );
}

export function generateStaticParams() {
  return cityList.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const city = findCity((await params).slug);
  if (!city) notFound();

  return {
    title: `${city.name} ${city.phase} Bungalows & Masterplan | Vastu Vihar Nepal`,
    description: city.metaDescription,
  };
}

export default async function CityPage({ params }: CityPageProps) {
  const city = findCity((await params).slug);
  if (!city) notFound();

  return (
    <main>
      <PageHero
        location={[
          { label: "Home", href: "/" },
          { label: "Cities", href: "/cities" },
          { label: city.name },
        ]}
        bgImage="/hero/models-hero.png"
        bgImageAlt="Vastu Vihar Nepal Residential Bungalow Models"
        headingLine1={`Vastu Vihar ${city.name}`}
        headingLine2={city.phase}
      />

      <div className={`container ${styles.content}`}>
        <div className={styles.cityLayout}>
          <section aria-labelledby="city-heading">
            <h2 id="city-heading" className={styles.heading} data-site-reveal="text">{city.name}</h2>
            {city.description.map((paragraph) => (
              <p key={paragraph} className={styles.description} data-site-reveal="text">{paragraph}</p>
            ))}
            <dl className={styles.details}>
              <div>
                <dt data-site-reveal="text">
                  <DetailIcon icon="masterplan" />
                  Masterplan
                </dt>
                <dd data-site-reveal="text">{describeInventory(city)}</dd>
              </div>
              <div>
                <dt data-site-reveal="text">
                  <DetailIcon icon="location" />
                  Site address
                </dt>
                <dd data-site-reveal="text">{city.location}</dd>
              </div>
              <div>
                <dt data-site-reveal="text">Project enquiries</dt>
                <dd className={styles.contacts} data-site-reveal="text">
                  <div className={styles.contactRow}>
                    <DetailIcon icon="phone" />
                    <div className={styles.contactPhones}>
                      {city.contacts.phones.map((phone) => (
                        <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                      ))}
                    </div>
                  </div>
                  <div className={styles.contactRow}>
                    <DetailIcon icon="email" />
                    <a href={`mailto:${city.contacts.email}`}>{city.contacts.email}</a>
                  </div>
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="masterplan-heading">
            <h2 id="masterplan-heading" className={`${styles.heading} ${styles.planHeading}`} data-site-reveal="text">{city.phase} Masterplan</h2>
            <Image
              {...city.masterPlan}
              alt={`${city.name} ${city.phase} masterplan showing bungalow plots, internal roads and amenities`}
              className={styles.planImage}
              unoptimized
            />
            <ActionButton
              text="View full-size masterplan"
              href={city.masterPlan.src}
              target="_blank"
              rel="noopener"
            />
          </section>
        </div>

        <OtherModelsCarousel
          projects={city.models}
          citySlug={city.slug}
          title={`Bungalow Models in ${city.name}`}
          subtitle="See the plot counts and built-up areas shown on the masterplan. Contact the project office for current availability."
        />

        <ModelLeadSection city={city} />
      </div>

      <FinancePartners />
      <FAQSection
        id="township-faq"
        revealText
        description={`Plan your visit and learn what to look for in the ${city.name} masterplan.`}
        items={[
          {
            question: `Where is Vastu Vihar ${city.name} ${city.phase}?`,
            answer: `The project site is at ${city.location}.`,
          },
          {
            question: `How many bungalows are planned in ${city.name}?`,
            answer: `The masterplan shows ${describeInventory(city)}. Contact the project team for current availability.`,
          },
          {
            question: "How can I view the masterplan in more detail?",
            answer: "Select View full-size masterplan above the model list to open the drawing and read the plot labels and dimensions.",
          },
          {
            question: "How do I arrange a site visit?",
            answer: "Call the project office or submit the enquiry form on this page to ask about arranging a visit.",
          },
        ]}
      />
    </main>
  );
}
