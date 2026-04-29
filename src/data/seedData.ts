import type {
  Book,
  BorrowRecord,
  MembershipPlan,
  PenaltyPaymentRecord,
  SanctionRecord,
  User,
} from "@/types"
import { addDays } from "@/utils/dateUtils"
import { getBookStatus } from "@/utils/libraryUtils"

export const membershipPlans: MembershipPlan[] = [
  {
    id: "free",
    name: "Free Plan",
    borrowLimit: 2,
    dueDays: 14,
    description: "A simple entry plan for light readers and quick demo flows.",
    features: ["Borrow up to 2 books", "Basic library suggestions", "Standard due window"],
    accentClassName:
      "border-[#d7c6b3] bg-white text-[#3b2d21] shadow-[0_20px_45px_rgba(36,24,16,0.06)]",
  },
  {
    id: "student",
    name: "Student Plan",
    borrowLimit: 5,
    dueDays: 21,
    description: "Balanced borrowing for active campus readers and student researchers.",
    features: ["Borrow up to 5 books", "Smart recommendations", "Extended due date"],
    accentClassName:
      "border-[#dbc5a4] bg-[#faf4eb] text-[#3b2d21] shadow-[0_20px_50px_rgba(91,69,48,0.10)]",
  },
  {
    id: "premium",
    name: "Premium Plan",
    borrowLimit: 10,
    dueDays: 30,
    description: "Priority access and generous borrowing for advanced readers.",
    features: ["Borrow up to 10 books", "Priority borrowing", "Advanced recommendations"],
    accentClassName:
      "border-[#8e734b] bg-[#1d2333] text-[#f7eddc] shadow-[0_22px_55px_rgba(20,27,40,0.24)]",
  },
]

export const seedUsers: User[] = [
  {
    id: "user-admin",
    name: "Elena Navarro",
    fullName: "Elena Navarro",
    email: "admin",
    password: "admin123",
    role: "admin",
    membershipPlanId: "premium",
    membershipPlan: "Premium Plan",
    borrowLimit: 10,
    department: "Library Administration",
    avatarInitials: "EN",
    createdAt: addDays(new Date(), -180).toISOString(),
  },
  {
    id: "user-student",
    name: "Miguel Santos",
    fullName: "Miguel Santos",
    email: "student",
    password: "student123",
    role: "student",
    membershipPlanId: "student",
    membershipPlan: "Student Plan",
    borrowLimit: 5,
    department: "BS Information Systems",
    studentId: "2024-11021",
    avatarInitials: "MS",
    createdAt: addDays(new Date(), -120).toISOString(),
  },
]

const rawBooks: Array<Omit<Book, "status">> = [
  {
    id: "book-001",
    title: "Applied Data Literacy",
    author: "Sofia Chen",
    isbn: "978-621-1000-01-0",
    category: "Technology",
    description:
      "A practical guide to dashboards, metrics, and data storytelling for modern campus teams.",
    coverImage: "",
    totalCopies: 6,
    availableCopies: 5,
    shelfLocation: "T-101",
  },
  {
    id: "book-002",
    title: "Founders on Campus",
    author: "Rafael Dela Cruz",
    isbn: "978-621-1000-02-7",
    category: "Entrepreneurship",
    description:
      "Stories and frameworks for student-led innovation, validation, and early startup execution.",
    coverImage: "",
    totalCopies: 5,
    availableCopies: 5,
    shelfLocation: "E-204",
  },
  {
    id: "book-003",
    title: "Library Service Design",
    author: "Amina Patel",
    isbn: "978-621-1000-03-4",
    category: "Design",
    description:
      "Service blueprinting, human-centered research, and experience design for library systems.",
    coverImage: "",
    totalCopies: 4,
    availableCopies: 4,
    shelfLocation: "D-118",
  },
  {
    id: "book-004",
    title: "Smart Campus Systems",
    author: "Daniel Reed",
    isbn: "978-621-1000-04-1",
    category: "Technology",
    description:
      "Connected learning environments, IoT-ready services, and practical digital transformation.",
    coverImage: "",
    totalCopies: 3,
    availableCopies: 2,
    shelfLocation: "T-115",
  },
  {
    id: "book-005",
    title: "Modern Philippine Literature",
    author: "Carla Mendoza",
    isbn: "978-621-1000-05-8",
    category: "Literature",
    description:
      "A curated collection of modern essays and fiction for reflection, culture, and discussion.",
    coverImage: "",
    totalCopies: 5,
    availableCopies: 5,
    shelfLocation: "L-201",
  },
  {
    id: "book-006",
    title: "Leadership for Quiet Teams",
    author: "Jordan Ellis",
    isbn: "978-621-1000-06-5",
    category: "Leadership",
    description:
      "Clear leadership principles for supportive collaboration, communication, and execution.",
    coverImage: "",
    totalCopies: 4,
    availableCopies: 4,
    shelfLocation: "L-314",
  },
  {
    id: "book-007",
    title: "Sustainable Innovation Playbook",
    author: "Naomi Brooks",
    isbn: "978-621-1000-07-2",
    category: "Sustainability",
    description:
      "A guide to designing scalable ideas with responsible operations and long-term value.",
    coverImage: "",
    totalCopies: 4,
    availableCopies: 4,
    shelfLocation: "S-110",
  },
  {
    id: "book-008",
    title: "Technology Ventures 101",
    author: "Maya Thompson",
    isbn: "978-621-1000-08-9",
    category: "Technology",
    description:
      "Bridge technical ideas and business models with a pitch-friendly introduction to product strategy.",
    coverImage: "",
    totalCopies: 4,
    availableCopies: 3,
    shelfLocation: "T-126",
  },
  {
    id: "book-009",
    title: "Research Methods for Builders",
    author: "Priya Nair",
    isbn: "978-621-1000-09-6",
    category: "Education",
    description:
      "User interviews, evidence gathering, and academic rigor for student founders and researchers.",
    coverImage: "",
    totalCopies: 3,
    availableCopies: 3,
    shelfLocation: "R-210",
  },
  {
    id: "book-010",
    title: "Brand Worlds",
    author: "Felix Hart",
    isbn: "978-621-1000-10-2",
    category: "Marketing",
    description:
      "A visual look at branding, storytelling, and identity systems that build trust with audiences.",
    coverImage: "",
    totalCopies: 4,
    availableCopies: 4,
    shelfLocation: "M-320",
  },
  {
    id: "book-011",
    title: "Creative Coding Basics",
    author: "Lena Ortiz",
    isbn: "978-621-1000-11-9",
    category: "Technology",
    description:
      "An approachable introduction to creative computation, interfaces, and digital interaction.",
    coverImage: "",
    totalCopies: 2,
    availableCopies: 2,
    shelfLocation: "T-140",
  },
  {
    id: "book-012",
    title: "The Student Pitch Deck",
    author: "Leo Ramirez",
    isbn: "978-621-1000-12-6",
    category: "Entrepreneurship",
    description:
      "Structure, visuals, and persuasion techniques for sharper workshop and capstone presentations.",
    coverImage: "",
    totalCopies: 6,
    availableCopies: 6,
    shelfLocation: "E-228",
  },
]

export const seedBooks: Book[] = rawBooks.map((book) => ({
  ...book,
  status: getBookStatus(book.availableCopies, book.totalCopies),
}))

export const seedBorrowRecords: BorrowRecord[] = [
  {
    id: "record-001",
    userId: "user-student",
    bookId: "book-001",
    borrowDate: addDays(new Date(), -7).toISOString(),
    dueDate: addDays(new Date(), 10).toISOString(),
    returnedDate: null,
  },
  {
    id: "record-002",
    userId: "user-student",
    bookId: "book-004",
    borrowDate: addDays(new Date(), -15).toISOString(),
    dueDate: addDays(new Date(), 2).toISOString(),
    returnedDate: null,
  },
  {
    id: "record-003",
    userId: "user-student",
    bookId: "book-008",
    borrowDate: addDays(new Date(), -25).toISOString(),
    dueDate: addDays(new Date(), -4).toISOString(),
    returnedDate: null,
  },
  {
    id: "record-004",
    userId: "user-student",
    bookId: "book-002",
    borrowDate: addDays(new Date(), -40).toISOString(),
    dueDate: addDays(new Date(), -18).toISOString(),
    returnedDate: addDays(new Date(), -16).toISOString(),
  },
]

export const seedSanctions: SanctionRecord[] = [
  {
    id: "sanction-001",
    userId: "user-student",
    userName: "Miguel Santos",
    bookId: "book-002",
    bookTitle: "Founders on Campus",
    dueDate: addDays(new Date(), -18).toISOString(),
    returnedAt: addDays(new Date(), -16).toISOString(),
    overdueDays: 1,
    fineAmount: 10,
    status: "Paid",
    createdAt: addDays(new Date(), -16).toISOString(),
  },
  {
    id: "sanction-002",
    userId: "user-student",
    userName: "Miguel Santos",
    bookId: "book-012",
    bookTitle: "The Student Pitch Deck",
    dueDate: addDays(new Date(), -9).toISOString(),
    returnedAt: addDays(new Date(), -6).toISOString(),
    overdueDays: 2,
    fineAmount: 20,
    status: "Unpaid",
    createdAt: addDays(new Date(), -6).toISOString(),
  },
]

export const seedPayments: PenaltyPaymentRecord[] = [
  {
    id: "payment-001",
    userId: "user-student",
    sanctionId: "sanction-001",
    amount: 10,
    paymentMethod: "GCash",
    referenceNumber: "GCASH-DEMO-1001",
    status: "Paid",
    paidAt: addDays(new Date(), -15).toISOString(),
  },
]
