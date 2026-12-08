export interface PdfUnit {
  code: string;
  hindiTitle: string;
  englishTitle: string;
  range: string;
}

export interface StudyBook {
  id: string;
  volumeLabel: string;
  bookNumber: number;
  hindiTitle: string;
  englishTitle: string;
  categoryLabel: string;
  subtitleHindi: string;
  pages: number;
  sizeLabel: string;
  sizeBytes: number;
  url: string;
  downloadFilename: string;
  units: PdfUnit[];
}

export const STUDY_BOOKS: StudyBook[] = [
  {
    id: 'ncc-book-2',
    volumeLabel: 'BOOK 02',
    bookNumber: 2,
    hindiTitle: 'एनसीसी (एसडी/एसडब्ल्यू) — विशिष्ट विषय (पुस्तक 2)',
    englishTitle: 'Specialized Subjects — Concise Q&A',
    categoryLabel: 'SPECIALIZED SUBJECTS',
    subtitleHindi: 'संक्षिप्त एवं दीर्घ उत्तरीय प्रश्न-उत्तर संकलन',
    pages: 43,
    sizeLabel: '248 KB',
    sizeBytes: 254453,
    url: `${import.meta.env.BASE_URL}assets/aistudio/NCC_Book2_Prashn_Uttar_335b6dfe.pdf`,
    downloadFilename: 'NCC_Book2_Prashn_Uttar.pdf',
    units: [
      {
        code: 'इकाई 1',
        hindiTitle: 'भारतीय सशस्त्र बल',
        englishTitle: 'Indian Armed Forces',
        range: 'AF-I – AF-VI',
      },
      {
        code: 'इकाई 2',
        hindiTitle: 'फ़ील्ड क्राफ्ट एवं बैटल क्राफ्ट',
        englishTitle: 'Field Craft & Battle Craft',
        range: 'FCBC-I – FCBC-VII',
      },
      {
        code: 'इकाई 3',
        hindiTitle: 'सैन्य संचार',
        englishTitle: 'Military Communication',
        range: 'MC-I – MC-III',
      },
      {
        code: 'इकाई 4',
        hindiTitle: 'मानचित्र पठन',
        englishTitle: 'Map Reading & GPS',
        range: 'MR-I – MR-XIII',
      },
      {
        code: 'इकाई 5',
        hindiTitle: 'सैन्य हथियार एवं उपकरण',
        englishTitle: 'Military Weapons & Equipment',
        range: 'MWE-I – MWE-III',
      },
    ],
  },
  {
    id: 'ncc-book-4',
    volumeLabel: 'BOOK 04',
    bookNumber: 4,
    hindiTitle: 'एनसीसी (एसडी/एसडब्ल्यू) — सामान्य विषय : जीवन कौशल (पुस्तक 4)',
    englishTitle: 'Common Subjects: Life Skills — Concise Q&A',
    categoryLabel: 'COMMON SUBJECTS · LIFE SKILLS',
    subtitleHindi: 'संक्षिप्त एवं दीर्घ उत्तरीय प्रश्न-उत्तर संकलन',
    pages: 37,
    sizeLabel: '226 KB',
    sizeBytes: 231762,
    url: `${import.meta.env.BASE_URL}assets/aistudio/NCC_Book4_Prashn_Uttar_b97d38aa.pdf`,
    downloadFilename: 'NCC_Book4_Prashn_Uttar.pdf',
    units: [
      {
        code: 'इकाई 1',
        hindiTitle: 'नैतिक मूल्य एवं नैतिकता',
        englishTitle: 'Moral Values & Ethics',
        range: 'ME-I – ME-III',
      },
      {
        code: 'इकाई 2',
        hindiTitle: 'व्यक्तित्व विकास एवं नेतृत्व',
        englishTitle: 'Personality Development & Leadership',
        range: 'PDLS-I – PDLS-V',
      },
      {
        code: 'इकाई 3',
        hindiTitle: 'साइबर विज्ञान',
        englishTitle: 'Cyber Science & Security',
        range: 'CS-I – CS-V',
      },
      {
        code: 'इकाई 4',
        hindiTitle: 'कैरियर काउंसलिंग',
        englishTitle: 'Career Counselling',
        range: 'CC-I – CC-III',
      },
      {
        code: 'इकाई 5',
        hindiTitle: 'नवाचार संकल्पना',
        englishTitle: 'Innovation Concepts',
        range: 'IC-I – IC-II',
      },
      {
        code: 'इकाई 6',
        hindiTitle: 'शारीरिक एवं मानसिक स्वास्थ्य',
        englishTitle: 'Physical & Mental Wellness',
        range: 'PMW-I – PMW-IX',
      },
    ],
  },
  {
    id: 'ncc-book-6',
    volumeLabel: 'BOOK 06',
    bookNumber: 6,
    hindiTitle: 'एनसीसी (एस.डी./एस.डब्ल्यू.) — राष्ट्र निर्माण एवं नागरिक तत्परता (पुस्तक 6)',
    englishTitle: 'Nation Building & Civic Readiness — Concise Q&A',
    categoryLabel: 'NATION BUILDING & CIVIC READINESS',
    subtitleHindi: 'संक्षिप्त एवं दीर्घ उत्तरीय प्रश्न-उत्तर संकलन',
    pages: 45,
    sizeLabel: '252 KB',
    sizeBytes: 258188,
    url: `${import.meta.env.BASE_URL}assets/aistudio/NCC_Book6_Prashn_Uttar_1c7ef3e8.pdf`,
    downloadFilename: 'NCC_Book6_Prashn_Uttar.pdf',
    units: [
      {
        code: 'विषय 1',
        hindiTitle: 'एन.सी.सी. बिल्डिंग ब्लॉक्स',
        englishTitle: 'NCC Building Blocks',
        range: 'NCC-I – III',
      },
      {
        code: 'विषय 2',
        hindiTitle: 'राष्ट्रीय एकता एवं जागरूकता',
        englishTitle: 'National Integration & Awareness',
        range: 'NI-I – II',
      },
      {
        code: 'विषय 3',
        hindiTitle: 'सीमावर्ती एवं तटीय क्षेत्र',
        englishTitle: 'Border & Coastal Areas',
        range: 'BCA-I – III',
      },
      {
        code: 'विषय 4',
        hindiTitle: 'आपदा प्रबंधन',
        englishTitle: 'Disaster Management',
        range: 'DM-I – VII',
      },
      {
        code: 'विषय 5',
        hindiTitle: 'पर्यावरण एवं सामान्य जागरूकता',
        englishTitle: 'Environment & General Awareness',
        range: 'EA-I – III, GA-I – III',
      },
      {
        code: 'विषय 6',
        hindiTitle: 'प्रकृति के साथ जीवन',
        englishTitle: 'Living with Nature',
        range: 'LWN-I – II',
      },
      {
        code: 'विषय 7',
        hindiTitle: 'सैन्य इतिहास',
        englishTitle: 'Military History',
        range: 'MH-I – VIII',
      },
      {
        code: 'विषय 8',
        hindiTitle: 'सामाजिक सेवा एवं सामुदायिक विकास',
        englishTitle: 'Social Service & Community Dev.',
        range: 'SSCD-I – VI',
      },
    ],
  },
];

export const TOTAL_PAGES = STUDY_BOOKS.reduce((sum, book) => sum + book.pages, 0);
export const TOTAL_UNITS = STUDY_BOOKS.reduce((sum, book) => sum + book.units.length, 0);
export const TOTAL_SIZE_KB = Math.round(
  STUDY_BOOKS.reduce((sum, book) => sum + book.sizeBytes, 0) / 1024
);
