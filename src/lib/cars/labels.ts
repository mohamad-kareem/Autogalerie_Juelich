// mobile.de enum values → German labels shown on the site.

export const fuelLabels: Record<string, string> = {
  PETROL: "Benzin",
  DIESEL: "Diesel",
  ELECTRICITY: "Elektro",
  HYBRID: "Hybrid (Benzin/Elektro)",
  HYBRID_DIESEL: "Hybrid (Diesel/Elektro)",
  PLUGIN_HYBRID: "Plug-in-Hybrid",
  LPG: "Autogas (LPG)",
  CNG: "Erdgas (CNG)",
  HYDROGENIUM: "Wasserstoff",
  ETHANOL: "Ethanol",
  OTHER: "Sonstige",
};

export const gearboxLabels: Record<string, string> = {
  MANUAL_GEAR: "Schaltgetriebe",
  MANUAL_GEARBOX: "Schaltgetriebe",
  AUTOMATIC_GEAR: "Automatik",
  AUTOMATIC_GEARBOX: "Automatik",
  SEMIAUTOMATIC_GEAR: "Halbautomatik",
  SEMIAUTOMATIC_GEARBOX: "Halbautomatik",
};

export const categoryLabels: Record<string, string> = {
  Cabrio: "Cabrio / Roadster",
  EstateCar: "Kombi",
  Limousine: "Limousine",
  OffRoad: "SUV / Geländewagen",
  SmallCar: "Kleinwagen",
  SportsCar: "Sportwagen / Coupé",
  Van: "Van / Minibus",
  OtherCar: "Andere",
};

export const colorLabels: Record<string, string> = {
  BEIGE: "Beige",
  BLACK: "Schwarz",
  BLUE: "Blau",
  BROWN: "Braun",
  GOLD: "Gold",
  GREEN: "Grün",
  GREY: "Grau",
  ORANGE: "Orange",
  PURPLE: "Violett",
  RED: "Rot",
  SILVER: "Silber",
  WHITE: "Weiß",
  YELLOW: "Gelb",
};

export const doorLabels: Record<string, string> = {
  TWO_OR_THREE: "2/3",
  FOUR_OR_FIVE: "4/5",
  SIX_OR_SEVEN: "6/7",
};

export const emissionLabels: Record<string, string> = {
  EURO1: "Euro 1",
  EURO2: "Euro 2",
  EURO3: "Euro 3",
  EURO4: "Euro 4",
  EURO5: "Euro 5",
  EURO6: "Euro 6",
  EURO6C: "Euro 6c",
  EURO6D: "Euro 6d",
  EURO6D_TEMP: "Euro 6d-TEMP",
};

/** Boolean feature flags of the Seller API → German equipment labels. */
export const featureLabels: Record<string, string> = {
  abs: "ABS",
  adaptiveCruiseControl: "Abstandstempomat",
  adaptiveLighting: "Adaptives Kurvenlicht",
  airSuspension: "Luftfederung",
  alarmSystem: "Alarmanlage",
  alloyWheels: "Leichtmetallfelgen",
  ambientLighting: "Ambientebeleuchtung",
  androidAuto: "Android Auto",
  appleCarPlay: "Apple CarPlay",
  armRest: "Mittelarmlehne",
  automaticRainSensor: "Regensensor",
  bendingLightsType: "Kurvenlicht",
  biXenonHeadlights: "Bi-Xenon-Scheinwerfer",
  blindSpotMonitor: "Totwinkel-Assistent",
  bluetooth: "Bluetooth",
  cdPlayer: "CD-Spieler",
  centralLock: "Zentralverriegelung",
  collisionAvoidance: "Notbremsassistent",
  cruiseControl: "Tempomat",
  daytimeRunningLamps: "Tagfahrlicht",
  digitalCockpit: "Digitales Cockpit",
  dabRadio: "DAB-Radio",
  electricAdjustableSeats: "Elektrisch verstellbare Sitze",
  electricExteriorMirrors: "Elektrische Seitenspiegel",
  electricHeatedSeats: "Sitzheizung",
  electricHeatedRearSeats: "Sitzheizung hinten",
  electricTailgate: "Elektrische Heckklappe",
  electricWindows: "Elektrische Fensterheber",
  emergencyCallSystem: "Notrufsystem",
  esp: "ESP",
  fullServiceHistory: "Scheckheftgepflegt",
  fullLedHeadlights: "LED-Scheinwerfer",
  handsFreePhoneSystem: "Freisprecheinrichtung",
  headUpDisplay: "Head-up-Display",
  heatedSteeringWheel: "Lenkradheizung",
  hillStartAssist: "Berganfahrassistent",
  immobilizer: "Wegfahrsperre",
  isofix: "Isofix",
  keylessEntry: "Keyless Entry",
  laneDepartureWarning: "Spurhalteassistent",
  leatherSteeringWheel: "Lederlenkrad",
  lightSensor: "Lichtsensor",
  massageSeats: "Massagesitze",
  multifunctionalWheel: "Multifunktionslenkrad",
  navigationSystem: "Navigationssystem",
  nonSmokerVehicle: "Nichtraucherfahrzeug",
  panoramicGlassRoof: "Panorama-Glasdach",
  parkAssist: "Einparkassistent",
  powerAssistedSteering: "Servolenkung",
  rearCamera: "Rückfahrkamera",
  roofRails: "Dachreling",
  sportSeats: "Sportsitze",
  sportPackage: "Sportpaket",
  startStopSystem: "Start-Stopp-Automatik",
  sunroof: "Schiebedach",
  tirePressureMonitoring: "Reifendruckkontrolle",
  tractionControlSystem: "Traktionskontrolle",
  trafficSignRecognition: "Verkehrszeichenerkennung",
  trailerCoupling: "Anhängerkupplung",
  tuner: "Radio",
  usb: "USB",
  ventilatedSeats: "Sitzbelüftung",
  voiceControl: "Sprachsteuerung",
  winterPackage: "Winterpaket",
  wirelessCharging: "Induktionsladen",
  xenonHeadlights: "Xenon-Scheinwerfer",
};

export const parkingSensorLabels: Record<string, string> = {
  FRONT: "Parksensoren vorne",
  REAR: "Parksensoren hinten",
  CAM: "Kamera",
  CAM_360_DEGREES: "360°-Kamera",
  SELF_STEERING_SYSTEM: "Selbstlenkendes Parksystem",
};

export const climatisationLabels: Record<string, string> = {
  MANUAL_CLIMATISATION: "Klimaanlage",
  AUTOMATIC_CLIMATISATION: "Klimaautomatik",
  AUTOMATIC_CLIMATISATION_2_ZONES: "2-Zonen-Klimaautomatik",
  AUTOMATIC_CLIMATISATION_3_ZONES: "3-Zonen-Klimaautomatik",
  AUTOMATIC_CLIMATISATION_4_ZONES: "4-Zonen-Klimaautomatik",
};

export function label(map: Record<string, string>, value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  return map[value] ?? value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, " ");
}
