import type { Metadata } from "next";
import { ActionButton } from "@/components/buttons/ActionButton";
import { FinancePartners } from "@/components/common/FinancePartners";
import { FAQSection } from "@/components/price-list/FAQSection";
import { PageHero } from "@/components/common/PageHero";
import { cityList, describeInventory } from "@/data/cities";
import styles from "./Cities.module.css";

const description =
  "Explore Vastu Vihar Nepal’s Phase 1 bungalow townships in Birtamode, Jhapa, and Birgunj, Parsa. Compare bungalow models, view the masterplans and contact each project office.";

const cityFaqs = [
  {
    question: "Which Vastu Vihar Nepal townships can I explore?",
    answer: "This page lists Birtamode Phase 1 in Charpani, Jhapa, and Birgunj Phase 1 in Laxmanwa, Parsa.",
  },
  {
    question: "How can I compare the bungalow models and masterplans?",
    answer: "Open a city page to view its full-size masterplan, compare planned bungalow counts and built-up areas, and open the individual model pages.",
  },
  {
    question: "How do I check availability or arrange a site visit?",
    answer: "Use the contact number or enquiry form on the city page. The local project team can confirm current availability and help you arrange a visit.",
  },
];

export const metadata: Metadata = {
  title: "Bungalow Projects in Birtamode and Birgunj | Vastu Vihar Nepal",
  description,
};

export default function CitiesPage() {
  return (
    <main>
      <PageHero
        location="Cities"
        bgImage="/hero/models-hero.png"
        bgImageAlt="Vastu Vihar Nepal Residential Bungalow Models"
        headingLine1="Our Cities"
        headingLine2="Across Nepal"
      />

      <section className={`container ${styles.content}`} aria-labelledby="cities-heading">
        <h2 id="cities-heading" className={styles.heading} data-site-reveal="text">Explore Our Townships</h2>
        <p className={styles.description} data-site-reveal="text">{description}</p>

        <div className={styles.grid}>
          {cityList.map((city) => (
            <article key={city.slug} className={styles.card} data-site-motion="off">
              <p className={styles.location} data-site-reveal="text">{city.state} · {city.phase}</p>
              <h3 data-site-reveal="text">{city.name}</h3>
              <p className={styles.address} data-site-reveal="text">{city.location}</p>
              <div className={styles.cardFooter}>
                <p data-site-reveal="text">{describeInventory(city)}</p>
                <ActionButton text={`Explore ${city.name}`} href={`/cities/${city.slug}`} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <FinancePartners />
      <FAQSection
        id="cities-faq"
        revealText
        description="Find your township, compare bungalow models and plan a site visit."
        items={cityFaqs}
      />
    </main>
  );
}
