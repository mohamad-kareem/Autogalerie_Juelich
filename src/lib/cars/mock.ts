import type { Car } from "./types";
import { slugify } from "../format";

// Sample stock shown only while the mobile.de credentials are not set.
type Seed = [string, string, string, number, string, number, number, string, string, string];
const seeds: Seed[] = [
  ["VW", "Golf", "Golf 1.5 TSI Life", 21490, "03/2021", 38500, 96, "Benzin", "Schaltgetriebe", "Kompaktklasse"],
  ["BMW", "3er", "320d Touring Sport Line", 26900, "05/2019", 84200, 140, "Diesel", "Automatik", "Kombi"],
  ["Mercedes-Benz", "A-Klasse", "A 180 Progressive", 24750, "09/2020", 41900, 100, "Benzin", "Automatik", "Limousine"],
  ["Audi", "A4", "A4 Avant 35 TDI S tronic", 27400, "02/2020", 76300, 120, "Diesel", "Automatik", "Kombi"],
  ["Skoda", "Octavia", "Octavia Combi 2.0 TDI Style", 22990, "11/2020", 92100, 110, "Diesel", "Automatik", "Kombi"],
  ["Ford", "Fiesta", "Fiesta 1.0 EcoBoost Titanium", 12490, "06/2019", 52800, 74, "Benzin", "Schaltgetriebe", "Kleinwagen"],
  ["Opel", "Corsa", "Corsa 1.2 Edition", 13890, "04/2021", 29700, 55, "Benzin", "Schaltgetriebe", "Kleinwagen"],
  ["Toyota", "C-HR", "C-HR 1.8 Hybrid Team D", 21990, "08/2019", 61200, 90, "Hybrid (Benzin/Elektro)", "Automatik", "SUV / Geländewagen"],
  ["Hyundai", "Tucson", "Tucson 1.6 T-GDI Trend", 25490, "07/2021", 44600, 110, "Benzin", "Schaltgetriebe", "SUV / Geländewagen"],
  ["Seat", "Leon", "Leon ST 1.5 TSI FR", 19990, "10/2020", 57400, 110, "Benzin", "Schaltgetriebe", "Kombi"],
  ["Renault", "Clio", "Clio TCe 90 Intens", 14290, "01/2022", 21800, 67, "Benzin", "Schaltgetriebe", "Kleinwagen"],
  ["Tesla", "Model 3", "Model 3 Standard Range Plus", 28900, "12/2020", 68900, 239, "Elektro", "Automatik", "Limousine"],
  ["Mazda", "CX-5", "CX-5 2.0 SKYACTIV-G Exclusive-Line", 23490, "03/2019", 71500, 121, "Benzin", "Schaltgetriebe", "SUV / Geländewagen"],
  ["Volvo", "XC60", "XC60 B4 D Momentum Pro", 34900, "09/2020", 88300, 145, "Diesel", "Automatik", "SUV / Geländewagen"],
];

const featurePool = [
  "Klimaautomatik",
  "Navigationssystem",
  "Sitzheizung",
  "Tempomat",
  "Einparkhilfe hinten",
  "Rückfahrkamera",
  "LED-Scheinwerfer",
  "Apple CarPlay",
  "Android Auto",
  "Bluetooth",
  "Leichtmetallfelgen",
  "Multifunktionslenkrad",
  "Spurhalteassistent",
  "Start-Stopp-Automatik",
  "Isofix",
  "Scheckheftgepflegt",
  "Nichtraucherfahrzeug",
  "Regensensor",
];

export const mockCars: Car[] = seeds.map((s, i) => {
  const [make, model, variant, price, reg, km, kw, fuel, gearbox, category] = s;
  const id = String(400000000 + i * 7919);
  const year = Number(reg.slice(3));
  return {
    id,
    slug: `${slugify(`${make} ${variant}`)}-${id}`,
    make,
    model,
    variant,
    title: `${make} ${variant}`,
    price,
    vatDeductible: i % 3 === 0,
    firstRegistration: reg,
    year,
    mileage: km,
    powerKw: kw,
    fuel,
    gearbox,
    category,
    color: ["Schwarz", "Weiß", "Grau", "Blau", "Silber"][i % 5],
    doors: "4/5",
    seats: 5,
    owners: 1 + (i % 2),
    cubicCapacity: fuel === "Elektro" ? null : 1500 + (i % 4) * 250,
    emissionClass: fuel === "Elektro" ? null : "Euro 6d",
    huUntil: `0${(i % 9) + 1}/2027`,
    accidentFree: true,
    warranty: i % 3 !== 1,
    consumption: fuel === "Elektro" ? "15,3 kWh/100 km (komb.)" : `${(4.6 + (i % 5) * 0.6).toFixed(1).replace(".", ",")} l/100 km (komb.)`,
    co2: fuel === "Elektro" ? "0 g/km (komb.)" : `${118 + (i % 5) * 12} g/km (komb.)`,
    efficiencyClass: null,
    description:
      "Beispielfahrzeug. Sobald der mobile.de-Zugang hinterlegt ist, erscheinen hier automatisch Ihre echten Fahrzeuge mit Fotos und Beschreibung.\n\nGepflegter Zustand, frisch durchgesehen, sofort verfügbar.",
    features: featurePool.filter((_, j) => (j + i) % 3 !== 0).sort((a, b) => a.localeCompare(b, "de")),
    images: [],
    createdAt: new Date(Date.UTC(2026, 10, 28 - i)).toISOString(),
    mobileUrl: null,
  };
});
