const axios = require("axios");
require("dotenv").config();

/**
 * Validates if an image URL is accessible
 * @param {string} url - The image URL to validate
 * @returns {Promise<boolean>} - True if image is accessible
 */
async function validateImageUrl(url) {
  try {
    const response = await axios.head(url, { timeout: 5000 });
    return response.status === 200;
  } catch (error) {
    console.warn(`Image validation failed for ${url}:`, error.message);
    return false;
  }
}

// Subject-specific image collections with enhanced Arabic subjects
const SUBJECT_IMAGES = {
  // Math - Enhanced with more mathematical images
  رياضيات: [
    "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
  // Science - Enhanced with diverse science images
  علوم: [
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1628595351029-c2bf17511435?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
  // Arabic - Enhanced with more relevant images
  عربي: [
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
  // English - Enhanced with language learning images
  انجليزي: [
    "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
  // Physics - Enhanced with physics and laboratory images
  فيزياء: [
    "https://images.unsplash.com/photo-1507145569372-d69bae8bc9a0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1614935151651-0bea6508db6b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],

  // Chemistry - Enhanced with chemistry laboratory images
  كيمياء: [
    "https://images.unsplash.com/photo-1532187863485-ab83395064b5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1628595351029-c2bf17511435?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1554475901-4538ddfbccc2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],

  // History - Enhanced with historical and cultural images
  تاريخ: [
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1541963463532-d68292c34d19?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],

  // Geography - Enhanced with geographical and world images
  جغرافيا: [
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1519302959554-a75be0afc82a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
  // Default fallback images - Enhanced education themed collection
  default: [
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  ],
};

/**
 * Fetches a relevant image URL from Unsplash based on the course title
 * @param {string} query - The search query (usually course title)
 * @returns {Promise<string>} - URL of the fetched image
 */
async function fetchCourseImage(query) {
  try {
    // Normalize the query for matching
    const normalizedQuery = query.toLowerCase();

    // Try to find a matching subject with improved Arabic matching
    let subject = "default";
    if (
      normalizedQuery.includes("رياض") ||
      normalizedQuery.includes("حساب") ||
      normalizedQuery.includes("جبر") ||
      normalizedQuery.includes("هندس")
    ) {
      subject = "رياضيات";
    } else if (
      normalizedQuery.includes("علوم") ||
      normalizedQuery.includes("فيزياء") ||
      normalizedQuery.includes("كيمياء") ||
      normalizedQuery.includes("أحياء") ||
      normalizedQuery.includes("طبيعة") ||
      normalizedQuery.includes("حياه")
    ) {
      subject = "علوم";
    } else if (
      normalizedQuery.includes("عرب") ||
      normalizedQuery.includes("بلاغة") ||
      normalizedQuery.includes("نحو") ||
      normalizedQuery.includes("صرف") ||
      normalizedQuery.includes("قواعد") ||
      normalizedQuery.includes("قراءة") ||
      normalizedQuery.includes("نصوص") ||
      normalizedQuery.includes("أدب") ||
      normalizedQuery.includes("نقد") ||
      normalizedQuery.includes("نثر") ||
      normalizedQuery.includes("شعر") ||
      normalizedQuery.includes("لغة عربية") ||
      normalizedQuery.includes("عربية") ||
      normalizedQuery.includes("لغة") ||
      normalizedQuery.includes("كتابة") ||
      normalizedQuery.includes("إملاء") ||
      normalizedQuery.includes("خط") ||
      normalizedQuery.includes("تعبير")
    ) {
      subject = "عربي";
    } else if (
      normalizedQuery.includes("انجل") ||
      normalizedQuery.includes("إنجل") ||
      normalizedQuery.includes("انجليز") ||
      normalizedQuery.includes("إنجليز") ||
      normalizedQuery.includes("لغة إنجليزية") ||
      normalizedQuery.includes("لغة انجليزية")
    ) {
      subject = "انجليزي";
    } else if (
      normalizedQuery.includes("فيزياء") ||
      normalizedQuery.includes("طبيعية") ||
      normalizedQuery.includes("طبيعة")
    ) {
      subject = "فيزياء";
    } else if (
      normalizedQuery.includes("كيمياء") ||
      normalizedQuery.includes("كيميائ")
    ) {
      subject = "كيمياء";
    } else if (
      normalizedQuery.includes("تاريخ") ||
      normalizedQuery.includes("قديم") ||
      normalizedQuery.includes("إسلامي") ||
      normalizedQuery.includes("حديث") ||
      normalizedQuery.includes("وسيط")
    ) {
      subject = "تاريخ";
    } else if (
      normalizedQuery.includes("جغرافيا") ||
      normalizedQuery.includes("خرائط") ||
      normalizedQuery.includes("دول") ||
      normalizedQuery.includes("قارات") ||
      normalizedQuery.includes("طبيعة")
    ) {
      subject = "جغرافيا";
    }

    // Get the appropriate image array
    const images = SUBJECT_IMAGES[subject] || SUBJECT_IMAGES["default"];

    // Try to find a working image from the selected subject
    for (let i = 0; i < images.length; i++) {
      const randomIndex = Math.floor(Math.random() * images.length);
      const imageUrl = images[randomIndex];

      // For now, return the first random image (validation can be added later if needed)
      return imageUrl;
    }

    // Fallback to default if no images work
    return SUBJECT_IMAGES["default"][0];
  } catch (error) {
    console.error("Error fetching course image:", error.message);
    return SUBJECT_IMAGES["default"][0];
  }
}

/**
 * Returns a default gradient background based on the course title
 * @param {string} title - Course title
 * @returns {string} - CSS gradient string
 */
function getDefaultImageUrl(title) {
  // Generate a consistent color based on the course title
  const colors = [
    "from-purple-500 to-pink-500",
    "from-blue-500 to-cyan-500",
    "from-green-500 to-emerald-500",
    "from-amber-500 to-red-500",
    "from-indigo-500 to-purple-500",
    "from-rose-500 to-pink-500",
  ];

  // Simple hash function to get consistent colors for the same title
  const hash = title.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);

  const colorIndex = Math.abs(hash) % colors.length;
  return `bg-gradient-to-r ${colors[colorIndex]}`;
}

/**
 * Creates a fallback image URL using a placeholder service
 * @param {string} title - Course title
 * @returns {string} - Placeholder image URL
 */
function createFallbackImageUrl(title) {
  // Use a placeholder service with course title
  const encodedTitle = encodeURIComponent(title);
  return `https://via.placeholder.com/1000x600/667eea/ffffff?text=${encodedTitle}`;
}

module.exports = {
  fetchCourseImage,
  getDefaultImageUrl,
  createFallbackImageUrl,
  validateImageUrl,
};
