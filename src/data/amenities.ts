export interface AmenityItem {
  name: string;
  src?: string;
  alt?: string;
}

export const amenitiesData: AmenityItem[] = [
  {"name": "Car Parking"},
  {"name": "Utility Space"},
  {"name": "Swimming Pool", "src": "/amenities/Swimming-Pool.png", "alt": "Swimming Pool"},
  {"name": "uPVC Glazed Doors"},
  {"name": "Gated Community", "src": "/amenities/gated-community.png", "alt": "Gated Community"},
  {"name": "Temple"},
  {"name": "Park", "src": "/amenities/garden.png", "alt": "Park"},
  {"name": "Shopping Complex", "src": "/amenities/Shoping-Complex.png", "alt": "Shopping Complex"},
];
