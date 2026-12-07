import cities from "./cities.json";
import cityModels from "./city-models.json";
import { projectsData } from "./projects";

export const cityList = cities.map((city) => {
  const slugs = cityModels[city.slug as keyof typeof cityModels];
  const models = slugs.map((slug) => projectsData[slug]);
  const bungalowCount = models.reduce((total, model) => {
    const plots = model.masterplan?.[city.slug] ?? [];
    return total + plots.reduce((count, plot) => count + plot.count, 0);
  }, 0);

  return { ...city, models, bungalowCount, modelCount: models.length };
});

export function findCity(slug: string) {
  return cityList.find((city) => city.slug === slug);
}

export function describeInventory(city: (typeof cityList)[number]) {
  return `${city.bungalowCount} planned bungalows across ${city.modelCount} models`;
}
