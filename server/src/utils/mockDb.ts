import { Role, QuestionType } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Pre-hash default passwords for consistency
const defaultPasswordHash = bcrypt.hashSync('student123', 10);
const adminPasswordHash = bcrypt.hashSync('admin123', 10);

export const memoryDb = {
  users: [
    {
      id: 'default-student-id',
      email: 'student@interviewace.ai',
      passwordHash: defaultPasswordHash,
      role: Role.STUDENT,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        id: 'default-student-profile-id',
        userId: 'default-student-id',
        name: 'Alex Coder',
        college: 'State University',
        degree: 'Information Technology',
        gradYear: 2026,
        skills: ['React', 'JavaScript', 'HTML', 'CSS', 'SQL'],
        xp: 350,
        points: 100,
        streak: 3,
        linkedin: 'https://linkedin.com/in/alex-coder',
        github: 'https://github.com/alex-coder',
        portfolio: 'https://alex-coder.dev',
        resumeUrl: '',
        resumeName: '',
        lastActiveDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    },
    {
      id: 'default-admin-id',
      email: 'admin@interviewace.ai',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        id: 'default-admin-profile-id',
        userId: 'default-admin-id',
        name: 'System Admin',
        college: 'InterviewAce HQ',
        degree: 'Computer Science',
        gradYear: 2026,
        skills: ['Security', 'Database Administration', 'DevOps'],
        xp: 0,
        points: 0,
        streak: 0,
        linkedin: '',
        github: '',
        portfolio: '',
        resumeUrl: '',
        resumeName: '',
        lastActiveDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    }
  ] as Array<any>,

  sessions: [] as Array<any>,
  
  resumeAnalyses: [
    {
      id: 'default-analysis-id',
      userId: 'default-student-id',
      resumeUrl: 'https://example.com/resume.pdf',
      resumeName: 'Alex_Resume.pdf',
      atsScore: 78,
      grammarScore: 85,
      technicalSkills: ['React', 'JavaScript', 'SQL', 'HTML', 'CSS'],
      missingSkills: ['TypeScript', 'Docker', 'AWS', 'Jest'],
      formattingFeedback: ['Include clear graduation date', 'Align project descriptions consistently'],
      suggestions: ['Quantify project metrics', 'Add deployment urls'],
      summary: 'Frontend-leaning junior developer with solid React and JavaScript base.',
      strengths: ['Clear project descriptions', 'Modern skill set'],
      weaknesses: ['Missing unit testing and deployment experiences'],
      createdAt: new Date()
    }
  ] as Array<any>,

  practiceHistory: [] as Array<any>,

  interviewSessions: [] as Array<any>,

  questions: [
    {
      id: 'q-two-sum',
      type: QuestionType.CODING,
      questionText: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
      difficulty: 'EASY',
      topic: 'Arrays',
      language: 'JavaScript',
      constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
      examples: [
        { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }
      ],
      hints: ['A brute force search checks all pairs. Can you do it in O(n) by caching complements?'],
      referenceAnswer: 'function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}',
      companyTags: ['Google', 'Amazon', 'Meta'],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'q-valid-parentheses',
      type: QuestionType.CODING,
      questionText: 'Determine if an input string s containing brackets is valid. Brackets must close in correct order.',
      difficulty: 'EASY',
      topic: 'Stack',
      language: 'JavaScript',
      constraints: ['1 <= s.length <= 10^4', 's consists of brackets only: "()[]{}"'],
      examples: [
        { input: 's = "()[]{}"', output: 'true' }
      ],
      hints: ['Use a stack. Pop when finding a matching closing bracket.'],
      referenceAnswer: 'function isValid(s) {\n  const stack = [];\n  const pairs = { ")": "(", "}": "{", "]": "[" };\n  for (let char of s) {\n    if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0;\n}',
      companyTags: ['Microsoft', 'Adobe'],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'q-mcq-lifo',
      type: QuestionType.MCQ,
      questionText: 'Which data structure follows the LIFO (Last In First Out) principle?',
      difficulty: 'EASY',
      topic: 'Stack',
      options: ['Queue', 'Stack', 'Linked List', 'Binary Tree'],
      referenceAnswer: 'Stack',
      companyTags: ['TCS', 'Infosys'],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'q-behavioral-mistake',
      type: QuestionType.BEHAVIORAL,
      questionText: 'Tell me about a time when you made a technical mistake on a project. What happened and how did you resolve it?',
      difficulty: 'MEDIUM',
      topic: 'Communication',
      hints: ['Focus on ownership and accountability.', 'Explain validation steps you took.'],
      referenceAnswer: 'Explain situational details using the STAR format.',
      companyTags: ['Amazon', 'Google'],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ] as Array<any>,

  companyPreps: [
    {
      id: 'c-google',
      companyName: 'Google',
      pattern: 'Google interviews look for strong algorithmic thinking, systems design expertise, and googliness. Loop includes recruiter chat, technical phone screen, and 3-4 onsites.',
      roadmap: {
        stages: [
          { name: 'Stage 1: Algorithmic Fluency', topics: ['Trees & Graphs', 'Recursion', 'DP'], weight: '50%' },
          { name: 'Stage 2: Systems Design', topics: ['Caching', 'Load Balancers', 'Scale'], weight: '30%' },
          { name: 'Stage 3: Googliness', topics: ['Leadership', 'Ambiguity', 'Ethics'], weight: '20%' }
        ]
      },
      tips: [
        'Think out loud: interviewers assess your logic stream.',
        'Explain complexities before coding.',
        'Dry run code with sample edge cases.'
      ],
      createdAt: new Date()
    },
    {
      id: 'c-amazon',
      companyName: 'Amazon',
      pattern: 'Amazon puts extreme emphasis on its 16 Leadership Principles. Expect standard Technical Coding tests, System Design, and behavioral questions mapping strictly to Leadership Principles.',
      roadmap: {
        stages: [
          { name: 'Stage 1: Leadership Principles', topics: ['Customer Obsession', 'Ownership', 'Deliver Results'], weight: '45%' },
          { name: 'Stage 2: DSA Practice', topics: ['Arrays & Hashmaps', 'Graphs & Trees', 'Sorting/Searching'], weight: '35%' },
          { name: 'Stage 3: System Architecture', topics: ['Microservices', 'Cache layers', 'Scalability'], weight: '20%' }
        ]
      },
      tips: [
        'Memorize Leadership Principles and prepare at least 2 stories for each.',
        'Focus on customer and scale.',
        'Write clean modular code.'
      ],
      createdAt: new Date()
    }
  ] as Array<any>,

  roadmaps: [] as Array<any>,

  achievements: [
    {
      id: 'ach-1',
      userId: 'default-student-id',
      badgeName: 'Welcome Boarder',
      description: 'Logged in and set up profile at InterviewAce AI.',
      iconUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=80&h=80&q=80',
      unlockedAt: new Date()
    }
  ] as Array<any>,

  leaderboard: [
    {
      id: 'lead-student',
      userId: 'default-student-id',
      xp: 350,
      points: 100,
      rank: 1,
      name: 'Alex Coder', // Denormalized for dashboard quick lists
      updatedAt: new Date()
    },
    {
      id: 'lead-peer1',
      userId: 'mock-peer-1',
      xp: 500,
      points: 150,
      rank: 2,
      name: 'Sarah Engineer',
      updatedAt: new Date()
    },
    {
      id: 'lead-peer2',
      userId: 'mock-peer-2',
      xp: 210,
      points: 70,
      rank: 3,
      name: 'Dev John',
      updatedAt: new Date()
    }
  ] as Array<any>,

  notifications: [
    {
      id: 'notif-1',
      userId: 'default-student-id',
      message: 'Welcome to InterviewAce AI! Kickstart by running a quick resume analysis.',
      type: 'SYSTEM',
      isRead: false,
      createdAt: new Date()
    }
  ] as Array<any>,

  bookmarks: [] as Array<any>,
};

// Check if database is offline (flag determined on boot in Express db config)
export const isDbOffline = () => {
  return process.env.DB_OFFLINE === 'true';
};
