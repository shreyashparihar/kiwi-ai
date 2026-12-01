import { GrievanceAnalysis } from "@/types";

const STORAGE_KEY = "jansuno_grievances_v1";

export const DEMO_PRESETS = [
  {
    language: "mr-IN",
    languageName: "Marathi (मराठी)",
    title: "Water Supply Disruption (पाणी टंचाई)",
    complaint: "आमच्या परिसरात गेल्या पाच दिवसांपासून पाणी येत नाही. अनेक वेळा तक्रार करूनही काहीच कारवाई झालेली नाही.",
    location: "Shivaji Nagar, Pune",
  },
  {
    language: "hi-IN",
    languageName: "Hindi (हिंदी)",
    title: "Garbage Collection Failure (कचरा समस्या)",
    complaint: "हमारे मोहल्ले में पिछले दो हफ़्तों से कचरा उठाने वाली गाड़ी नहीं आई है, चारों तरफ बदबू और कचरे का ढेर लग गया है और बीमारियां फैलने का डर है।",
    location: "Ward 14, Bhopal",
  },
  {
    language: "en-IN",
    languageName: "English",
    title: "Damaged Highway Road & Potholes",
    complaint: "The main arterial road connecting Sector 4 to the national highway is riddled with deep hazardous potholes, causing severe vehicular damage and daily two-wheeler accidents.",
    location: "Sector 4 Outer Ring Road, Bengaluru",
  },
];

export function getStoredGrievances(): GrievanceAnalysis[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to read from localStorage", e);
    return [];
  }
}

export function saveGrievance(item: GrievanceAnalysis) {
  if (typeof window === "undefined") return;
  try {
    const items = getStoredGrievances();
    const updated = [item, ...items.filter((x) => x.id !== item.id)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save to localStorage", e);
  }
}

export function getGrievanceById(id: string): GrievanceAnalysis | null {
  const items = getStoredGrievances();
  return items.find((x) => x.id === id) || null;
}

