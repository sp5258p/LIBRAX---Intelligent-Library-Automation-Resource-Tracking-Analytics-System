export interface CatalogItem {
  id: string;
  mongoId?: string;
  itemType: 'book' | 'newspaper' | 'magazine';
  title: string;
  author?: string;
  publisher?: string;
  category: string;
  rating: number;
  chapters: number;
  pages: number;
  year?: number;
  language: string;
  issue?: number;
  date?: string;
  headlines?: string[];
  totalCopies: number;
  availableCopies: number;
  coverClass: string;
  coverIcon: string;
  coverUrl?: string | null;
  description: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'librarian' | 'student';
  status: 'active' | 'inactive';
  verified: boolean;
  memberId: string;
  avatar: string | null;
}

export interface BorrowRecord {
  borrowId: string;
  date: string;
  dueDate: string;
  returned: boolean;
  status: string;
  fineAmount: number;
  finePaid: boolean;
}

export interface FineRecord {
  borrowId: string;
  itemCode: string;
  title: string;
  author: string;
  category: string;
  coverClass: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  overdueDays: number;
  fineAmount: number;
  finePaid: boolean;
  finePaidAt: string | null;
}

export interface ProgressRecord {
  chapter: number;
  minutes: number;
  bookmark?: number;
  completed?: boolean;
}

export interface HistoryRecord {
  id: string;
  title: string;
  type: string;
  date: string;
  minutes: number;
}

export interface NotificationItem {
  id: string;
  text: string;
  icon: string;
  type: string;
  unread: boolean;
  time: string;
}

export interface StreakState {
  current: number;
  longest: number;
  readingDays: Record<string, number>;
  lastDate: string | null;
  totalMinutes: number;
  dailyGoal: number;
  todayMinutes: number;
  todayDone: boolean;
  xp: number;
  unlockedAch: Record<string, boolean>;
}

export interface SettingsState {
  notifEmail: boolean;
  notifSms: boolean;
  darkMode: boolean;
  fontSize: number;
  readerTheme: 'light' | 'sepia' | 'dark';
  rememberLogin: boolean;
}

export interface AppState {
  user: UserProfile | null;
  pendingOtpEmail: string | null;
  catalog: CatalogItem[];
  borrowed: Record<string, BorrowRecord>;
  fines: FineRecord[];
  favorites: Record<string, boolean>;
  wishlist: Record<string, boolean>;
  readingProgress: Record<string, ProgressRecord>;
  readingHistory: HistoryRecord[];
  notifications: NotificationItem[];
  streak: StreakState;
  settings: SettingsState;
}
