export interface PdfChapterCount {
  code: string;
  questions: number;
}

export interface PdfUnit {
  code: string;
  hindiTitle: string;
  englishTitle: string;
  range: string;
  questionCount: number;
  objectiveCount: number;
  shortCount: number;
  longCount: number;
  chapters: PdfChapterCount[];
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
  totalQuestions: number;
  objectiveQuestions: number;
  shortQuestions: number;
  longQuestions: number;
  totalChapters: number;
}

type RawStudyBook = Omit<
  StudyBook,
  'totalQuestions' | 'objectiveQuestions' | 'shortQuestions' | 'longQuestions' | 'totalChapters'
>;

const RAW_STUDY_BOOKS: RawStudyBook[] = [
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
        questionCount: 148,
        objectiveCount: 90,
        shortCount: 28,
        longCount: 30,
        chapters: [
          { code: 'AF-I', questions: 25 },
          { code: 'AF-II', questions: 25 },
          { code: 'AF-III', questions: 25 },
          { code: 'AF-IV', questions: 25 },
          { code: 'AF-V', questions: 23 },
          { code: 'AF-VI', questions: 25 },
        ],
      },
      {
        code: 'इकाई 2',
        hindiTitle: 'फ़ील्ड क्राफ्ट एवं बैटल क्राफ्ट',
        englishTitle: 'Field Craft & Battle Craft',
        range: 'FCBC-I – FCBC-VII',
        questionCount: 143,
        objectiveCount: 83,
        shortCount: 31,
        longCount: 29,
        chapters: [
          { code: 'FCBC-I', questions: 28 },
          { code: 'FCBC-II', questions: 20 },
          { code: 'FCBC-III', questions: 17 },
          { code: 'FCBC-IV', questions: 19 },
          { code: 'FCBC-V', questions: 20 },
          { code: 'FCBC-VI', questions: 20 },
          { code: 'FCBC-VII', questions: 19 },
        ],
      },
      {
        code: 'इकाई 3',
        hindiTitle: 'सैन्य संचार',
        englishTitle: 'Military Communication',
        range: 'MC-I – MC-III',
        questionCount: 75,
        objectiveCount: 46,
        shortCount: 19,
        longCount: 10,
        chapters: [
          { code: 'MC-I', questions: 25 },
          { code: 'MC-II', questions: 25 },
          { code: 'MC-III', questions: 25 },
        ],
      },
      {
        code: 'इकाई 4',
        hindiTitle: 'मानचित्र पठन',
        englishTitle: 'Map Reading & GPS',
        range: 'MR-I – MR-XIII',
        questionCount: 300,
        objectiveCount: 180,
        shortCount: 60,
        longCount: 60,
        chapters: [
          { code: 'MR-I', questions: 25 },
          { code: 'MR-II', questions: 25 },
          { code: 'MR-III', questions: 25 },
          { code: 'MR-IV', questions: 25 },
          { code: 'MR-V', questions: 25 },
          { code: 'MR-VI', questions: 25 },
          { code: 'MR-VII', questions: 25 },
          { code: 'MR-VIII', questions: 25 },
          { code: 'MR-IX', questions: 25 },
          { code: 'MR-X/XI', questions: 25 },
          { code: 'MR-XII', questions: 25 },
          { code: 'MR-XIII', questions: 25 },
        ],
      },
      {
        code: 'इकाई 5',
        hindiTitle: 'सैन्य हथियार एवं उपकरण',
        englishTitle: 'Military Weapons & Equipment',
        range: 'MWE-I – MWE-III',
        questionCount: 80,
        objectiveCount: 60,
        shortCount: 10,
        longCount: 10,
        chapters: [
          { code: 'MWE-I', questions: 20 },
          { code: 'MWE-II', questions: 25 },
          { code: 'MWE-III', questions: 35 },
        ],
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
        questionCount: 75,
        objectiveCount: 45,
        shortCount: 15,
        longCount: 15,
        chapters: [
          { code: 'ME-I', questions: 25 },
          { code: 'ME-II', questions: 25 },
          { code: 'ME-III', questions: 25 },
        ],
      },
      {
        code: 'इकाई 2',
        hindiTitle: 'व्यक्तित्व विकास एवं नेतृत्व',
        englishTitle: 'Personality Development & Leadership',
        range: 'PDLS-I – PDLS-V',
        questionCount: 130,
        objectiveCount: 80,
        shortCount: 25,
        longCount: 25,
        chapters: [
          { code: 'PDLS-I', questions: 30 },
          { code: 'PDLS-II', questions: 25 },
          { code: 'PDLS-III', questions: 25 },
          { code: 'PDLS-IV', questions: 25 },
          { code: 'PDLS-V', questions: 25 },
        ],
      },
      {
        code: 'इकाई 3',
        hindiTitle: 'साइबर विज्ञान',
        englishTitle: 'Cyber Science & Security',
        range: 'CS-I – CS-V',
        questionCount: 125,
        objectiveCount: 75,
        shortCount: 25,
        longCount: 25,
        chapters: [
          { code: 'CS-I', questions: 25 },
          { code: 'CS-II', questions: 25 },
          { code: 'CS-III', questions: 25 },
          { code: 'CS-IV', questions: 25 },
          { code: 'CS-V', questions: 25 },
        ],
      },
      {
        code: 'इकाई 4',
        hindiTitle: 'कैरियर काउंसलिंग',
        englishTitle: 'Career Counselling',
        range: 'CC-I – CC-III',
        questionCount: 75,
        objectiveCount: 45,
        shortCount: 15,
        longCount: 15,
        chapters: [
          { code: 'CC-I', questions: 25 },
          { code: 'CC-II', questions: 25 },
          { code: 'CC-III', questions: 25 },
        ],
      },
      {
        code: 'इकाई 5',
        hindiTitle: 'नवाचार संकल्पना',
        englishTitle: 'Innovation Concepts',
        range: 'IC-I – IC-II',
        questionCount: 50,
        objectiveCount: 30,
        shortCount: 10,
        longCount: 10,
        chapters: [
          { code: 'IC-I', questions: 25 },
          { code: 'IC-II', questions: 25 },
        ],
      },
      {
        code: 'इकाई 6',
        hindiTitle: 'शारीरिक एवं मानसिक स्वास्थ्य',
        englishTitle: 'Physical & Mental Wellness',
        range: 'PMW-I – PMW-IX',
        questionCount: 225,
        objectiveCount: 135,
        shortCount: 45,
        longCount: 45,
        chapters: [
          { code: 'PMW-I', questions: 25 },
          { code: 'PMW-II', questions: 25 },
          { code: 'PMW-III', questions: 25 },
          { code: 'PMW-IV', questions: 25 },
          { code: 'PMW-V', questions: 25 },
          { code: 'PMW-VI', questions: 25 },
          { code: 'PMW-VII', questions: 25 },
          { code: 'PMW-VIII', questions: 25 },
          { code: 'PMW-IX', questions: 25 },
        ],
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
        questionCount: 72,
        objectiveCount: 45,
        shortCount: 14,
        longCount: 13,
        chapters: [
          { code: 'NCC-I', questions: 25 },
          { code: 'NCC-II', questions: 23 },
          { code: 'NCC-III', questions: 24 },
        ],
      },
      {
        code: 'विषय 2',
        hindiTitle: 'राष्ट्रीय एकता एवं जागरूकता',
        englishTitle: 'National Integration & Awareness',
        range: 'NI-I – II',
        questionCount: 46,
        objectiveCount: 30,
        shortCount: 9,
        longCount: 7,
        chapters: [
          { code: 'NI-I', questions: 24 },
          { code: 'NI-II', questions: 22 },
        ],
      },
      {
        code: 'विषय 3',
        hindiTitle: 'सीमावर्ती एवं तटीय क्षेत्र',
        englishTitle: 'Border & Coastal Areas',
        range: 'BCA-I – III',
        questionCount: 63,
        objectiveCount: 41,
        shortCount: 14,
        longCount: 8,
        chapters: [
          { code: 'BCA-I', questions: 23 },
          { code: 'BCA-II', questions: 18 },
          { code: 'BCA-III', questions: 22 },
        ],
      },
      {
        code: 'विषय 4',
        hindiTitle: 'आपदा प्रबंधन',
        englishTitle: 'Disaster Management',
        range: 'DM-I – VII',
        questionCount: 137,
        objectiveCount: 99,
        shortCount: 23,
        longCount: 15,
        chapters: [
          { code: 'DM-I', questions: 21 },
          { code: 'DM-II', questions: 20 },
          { code: 'DM-III', questions: 21 },
          { code: 'DM-IV', questions: 19 },
          { code: 'DM-V', questions: 18 },
          { code: 'DM-VI', questions: 19 },
          { code: 'DM-VII', questions: 19 },
        ],
      },
      {
        code: 'विषय 5',
        hindiTitle: 'पर्यावरण एवं सामान्य जागरूकता',
        englishTitle: 'Environment & General Awareness',
        range: 'EA-I – III, GA-I – III',
        questionCount: 176,
        objectiveCount: 118,
        shortCount: 30,
        longCount: 28,
        chapters: [
          { code: 'EA-I', questions: 26 },
          { code: 'EA-II', questions: 30 },
          { code: 'EA-III', questions: 30 },
          { code: 'GA-I', questions: 30 },
          { code: 'GA-II', questions: 30 },
          { code: 'GA-III', questions: 30 },
        ],
      },
      {
        code: 'विषय 6',
        hindiTitle: 'प्रकृति के साथ जीवन',
        englishTitle: 'Living with Nature',
        range: 'LWN-I – II',
        questionCount: 50,
        objectiveCount: 30,
        shortCount: 10,
        longCount: 10,
        chapters: [
          { code: 'LWN-I', questions: 25 },
          { code: 'LWN-II', questions: 25 },
        ],
      },
      {
        code: 'विषय 7',
        hindiTitle: 'सैन्य इतिहास',
        englishTitle: 'Military History',
        range: 'MH-I – VIII',
        questionCount: 146,
        objectiveCount: 90,
        shortCount: 27,
        longCount: 29,
        chapters: [
          { code: 'MH-I', questions: 17 },
          { code: 'MH-II', questions: 16 },
          { code: 'MH-III', questions: 16 },
          { code: 'MH-IV', questions: 16 },
          { code: 'MH-V', questions: 32 },
          { code: 'MH-VI', questions: 16 },
          { code: 'MH-VII', questions: 17 },
          { code: 'MH-VIII', questions: 16 },
        ],
      },
      {
        code: 'विषय 8',
        hindiTitle: 'सामाजिक सेवा एवं सामुदायिक विकास',
        englishTitle: 'Social Service & Community Dev.',
        range: 'SSCD-I – VI',
        questionCount: 147,
        objectiveCount: 89,
        shortCount: 29,
        longCount: 29,
        chapters: [
          { code: 'SSCD-I', questions: 25 },
          { code: 'SSCD-II', questions: 25 },
          { code: 'SSCD-III', questions: 23 },
          { code: 'SSCD-IV', questions: 24 },
          { code: 'SSCD-V', questions: 25 },
          { code: 'SSCD-VI', questions: 25 },
        ],
      },
    ],
  },
];

export const STUDY_BOOKS: StudyBook[] = RAW_STUDY_BOOKS.map((book) => ({
  ...book,
  totalQuestions: book.units.reduce((sum, unit) => sum + unit.questionCount, 0),
  objectiveQuestions: book.units.reduce((sum, unit) => sum + unit.objectiveCount, 0),
  shortQuestions: book.units.reduce((sum, unit) => sum + unit.shortCount, 0),
  longQuestions: book.units.reduce((sum, unit) => sum + unit.longCount, 0),
  totalChapters: book.units.reduce((sum, unit) => sum + unit.chapters.length, 0),
}));

export const TOTAL_PAGES = STUDY_BOOKS.reduce((sum, book) => sum + book.pages, 0);
export const TOTAL_UNITS = STUDY_BOOKS.reduce((sum, book) => sum + book.units.length, 0);
export const TOTAL_CHAPTERS = STUDY_BOOKS.reduce((sum, book) => sum + book.totalChapters, 0);
export const TOTAL_QUESTIONS = STUDY_BOOKS.reduce((sum, book) => sum + book.totalQuestions, 0);
export const TOTAL_OBJECTIVE = STUDY_BOOKS.reduce((sum, book) => sum + book.objectiveQuestions, 0);
export const TOTAL_SHORT = STUDY_BOOKS.reduce((sum, book) => sum + book.shortQuestions, 0);
export const TOTAL_LONG = STUDY_BOOKS.reduce((sum, book) => sum + book.longQuestions, 0);
export const TOTAL_SIZE_KB = Math.round(
  STUDY_BOOKS.reduce((sum, book) => sum + book.sizeBytes, 0) / 1024
);
