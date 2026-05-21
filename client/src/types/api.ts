export type User = {
  _id: string;
  name: string;
  email: string;
  streak: number;
  preferences: { level: string; dailyMinutes: number; interests: string[] };
};

export type Topic = {
  _id: string;
  topic: string;
  mastery: number;
  minutes: number;
};

export type Overview = {
  greeting: string;
  streak: number;
  stats: { courses: number; quizzes: number; mastery: number };
  topics: Topic[];
  weeklyActivity: { topic: string; minutes: number; mastery: number }[];
  recommendations: string[];
  insight: string;
};

export type Lesson = {
  title: string;
  summary: string;
  body: string;
  videoUrl?: string;
  resources: { title: string; url: string }[];
  skills: string[];
};

export type LearningPath = {
  _id?: string;
  title: string;
  category: string;
  description: string;
  level: string;
  estimatedHours: number;
  source: string;
  modules: { title: string; outcome: string; lessons: Lesson[] }[];
};

export type Conversation = {
  _id: string;
  title: string;
  messages: { role: "user" | "model"; text: string; createdAt: string }[];
};

export type Assessment = {
  _id: string;
  topic: string;
  difficulty: string;
  questions: {
    type: "multiple-choice" | "open-ended" | "coding";
    prompt: string;
    options?: string[];
    explanation: string;
    topic: string;
  }[];
};
