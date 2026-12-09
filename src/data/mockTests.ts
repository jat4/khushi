export interface MockQuestion {
  id: string;
  number: number;
  book: 2 | 4 | 6;
  unit: string;
  chapter: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
}

export interface MockTestMeta {
  id: string;
  number: number;
  title: string;
  hindiSubtitle: string;
  totalQuestions: number;
  durationMinutes: number;
  bookCounts: {
    book2: number;
    book4: number;
    book6: number;
  };
  dataPath: string;
}

export interface MockTestProgress {
  testId: string;
  answers: Record<number, number>; // question index (0..149) -> selected option index (0..3)
  markedForReview: number[]; // question indices (0..149)
  currentIndex: number;
  remainingSeconds: number;
  startedAt: number;
  updatedAt: number;
}

export interface MockTestResultRecord {
  testId: string;
  correct: number;
  incorrect: number;
  unattempted: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number;
  completedAt: number;
  answers: Record<number, number>;
}

export interface MockTestHistoryEntry {
  attempts: number;
  bestScore: number;
  bestPercentage: number;
  lastResult: MockTestResultRecord;
}

export const OPTION_LABELS = ['क', 'ख', 'ग', 'घ'] as const;
export const QUESTIONS_PER_MOCK = 150;
export const DURATION_MINUTES = 120;
export const DURATION_SECONDS = DURATION_MINUTES * 60;

export const BOOK_SHORT_NAMES: Record<2 | 4 | 6, string> = {
  2: 'Book 2 · Specialized',
  4: 'Book 4 · Common & Life Skills',
  6: 'Book 6 · Nation & Society',
};

export const MOCK_TESTS: MockTestMeta[] = [
  {
    id: 'mock-test-1',
    number: 1,
    title: 'Mock Test 1',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 1',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 46, book6: 57 },
    dataPath: 'data/mock-tests/mock-test-1.json',
  },
  {
    id: 'mock-test-2',
    number: 2,
    title: 'Mock Test 2',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 2',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 46, book6: 57 },
    dataPath: 'data/mock-tests/mock-test-2.json',
  },
  {
    id: 'mock-test-3',
    number: 3,
    title: 'Mock Test 3',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 3',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 46, book6: 57 },
    dataPath: 'data/mock-tests/mock-test-3.json',
  },
  {
    id: 'mock-test-4',
    number: 4,
    title: 'Mock Test 4',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 4',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 46, book6: 57 },
    dataPath: 'data/mock-tests/mock-test-4.json',
  },
  {
    id: 'mock-test-5',
    number: 5,
    title: 'Mock Test 5',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 5',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 46, book6: 57 },
    dataPath: 'data/mock-tests/mock-test-5.json',
  },
  {
    id: 'mock-test-6',
    number: 6,
    title: 'Mock Test 6',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 6',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 45, book6: 58 },
    dataPath: 'data/mock-tests/mock-test-6.json',
  },
  {
    id: 'mock-test-7',
    number: 7,
    title: 'Mock Test 7',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 7',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 45, book6: 58 },
    dataPath: 'data/mock-tests/mock-test-7.json',
  },
  {
    id: 'mock-test-8',
    number: 8,
    title: 'Mock Test 8',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 8',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 45, book6: 58 },
    dataPath: 'data/mock-tests/mock-test-8.json',
  },
  {
    id: 'mock-test-9',
    number: 9,
    title: 'Mock Test 9',
    hindiSubtitle: 'एनसीसी पूर्ण पाठ्यक्रम अभ्यास परीक्षा — सेट 9',
    totalQuestions: 150,
    durationMinutes: 120,
    bookCounts: { book2: 47, book4: 45, book6: 58 },
    dataPath: 'data/mock-tests/mock-test-9.json',
  },
];

export const TOTAL_MOCK_TESTS = MOCK_TESTS.length;
export const TOTAL_MOCK_QUESTIONS = MOCK_TESTS.reduce((sum, test) => sum + test.totalQuestions, 0);

const PROGRESS_KEY_PREFIX = 'ncc_mock_progress_v1_';
const HISTORY_STORAGE_KEY = 'ncc_mock_history_v1';

const questionCache = new Map<string, MockQuestion[]>();

export async function loadMockTestQuestions(test: MockTestMeta): Promise<MockQuestion[]> {
  const cached = questionCache.get(test.id);
  if (cached) return cached;

  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const url = `${normalizedBase}${test.dataPath.replace(/^\/+/, '')}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Unable to load ${test.title} questions (${response.status}).`);
  }

  const payload = (await response.json()) as { id: string; questions: MockQuestion[] };
  if (!payload || !Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw new Error(`Invalid question dataset for ${test.title}.`);
  }

  questionCache.set(test.id, payload.questions);
  return payload.questions;
}

export function formatDurationClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function loadProgress(testId: string): MockTestProgress | null {
  try {
    const raw = window.localStorage.getItem(`${PROGRESS_KEY_PREFIX}${testId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MockTestProgress>;
    if (
      parsed.testId !== testId ||
      typeof parsed.remainingSeconds !== 'number' ||
      typeof parsed.currentIndex !== 'number' ||
      typeof parsed.answers !== 'object' ||
      parsed.answers === null
    ) {
      return null;
    }
    return {
      testId,
      answers: parsed.answers,
      markedForReview: Array.isArray(parsed.markedForReview) ? parsed.markedForReview : [],
      currentIndex: Math.min(Math.max(0, parsed.currentIndex), QUESTIONS_PER_MOCK - 1),
      remainingSeconds: Math.min(Math.max(0, parsed.remainingSeconds), DURATION_SECONDS),
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : Date.now(),
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveProgress(progress: MockTestProgress): void {
  try {
    window.localStorage.setItem(
      `${PROGRESS_KEY_PREFIX}${progress.testId}`,
      JSON.stringify(progress)
    );
  } catch {
    // Ignore storage quota / private browsing restrictions
  }
}

export function clearProgress(testId: string): void {
  try {
    window.localStorage.removeItem(`${PROGRESS_KEY_PREFIX}${testId}`);
  } catch {
    // Ignore storage restrictions
  }
}

export function loadAllProgressMap(): Record<string, MockTestProgress> {
  const map: Record<string, MockTestProgress> = {};
  for (const test of MOCK_TESTS) {
    const progress = loadProgress(test.id);
    if (progress) {
      map[test.id] = progress;
    }
  }
  return map;
}

export function loadHistoryMap(): Record<string, MockTestHistoryEntry> {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, MockTestHistoryEntry>;
  } catch {
    return {};
  }
}

export function saveCompletedResult(result: MockTestResultRecord): Record<string, MockTestHistoryEntry> {
  const current = loadHistoryMap();
  const prev = current[result.testId];
  const nextEntry: MockTestHistoryEntry = {
    attempts: (prev?.attempts ?? 0) + 1,
    bestScore: Math.max(prev?.bestScore ?? 0, result.correct),
    bestPercentage: Math.max(prev?.bestPercentage ?? 0, result.percentage),
    lastResult: result,
  };
  const updated = {
    ...current,
    [result.testId]: nextEntry,
  };
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage restrictions
  }
  clearProgress(result.testId);
  return updated;
}

export function evaluateMockTest(
  testId: string,
  questions: MockQuestion[],
  answers: Record<number, number>,
  timeTakenSeconds: number
): MockTestResultRecord {
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;

  questions.forEach((q, idx) => {
    const selected = answers[idx];
    if (selected === undefined) {
      unattempted += 1;
    } else if (selected === q.correctIndex) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  });

  const total = questions.length;
  const percentage = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;

  return {
    testId,
    correct,
    incorrect,
    unattempted,
    total,
    percentage,
    timeTakenSeconds: Math.max(1, Math.min(DURATION_SECONDS, Math.round(timeTakenSeconds))),
    completedAt: Date.now(),
    answers: { ...answers },
  };
}
