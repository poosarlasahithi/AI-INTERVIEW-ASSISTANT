import { PrismaClient, Role, Type, QuestionType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Default Admin User
  const adminEmail = 'admin@interviewace.ai';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminUser;
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        role: Role.ADMIN,
        isVerified: true,
        profile: {
          create: {
            name: 'System Admin',
            college: 'InterviewAce HQ',
            degree: 'Computer Science',
            gradYear: 2026,
            skills: ['Security', 'Database Administration', 'DevOps'],
          },
        },
      },
    });
    console.log('Created default admin: admin@interviewace.ai / admin123');
  } else {
    adminUser = existingAdmin;
    console.log('Admin user already exists.');
  }

  // 2. Create Default Student User (for testing out-of-the-box)
  const studentEmail = 'student@interviewace.ai';
  const existingStudent = await prisma.user.findUnique({
    where: { email: studentEmail },
  });

  if (!existingStudent) {
    const passwordHash = await bcrypt.hash('student123', 10);
    await prisma.user.create({
      data: {
        email: studentEmail,
        passwordHash,
        role: Role.STUDENT,
        isVerified: true,
        profile: {
          create: {
            name: 'Alex Coder',
            college: 'State University',
            degree: 'Information Technology',
            gradYear: 2026,
            skills: ['React', 'JavaScript', 'HTML', 'CSS', 'SQL'],
            xp: 350,
            points: 100,
            streak: 3,
          },
        },
        leaderboard: {
          create: {
            xp: 350,
            points: 100,
          },
        },
      },
    });
    console.log('Created default student: student@interviewace.ai / student123');
  }

  // 3. Create Sample Questions (DSA, Tech, HR)
  const existingQuestions = await prisma.question.count();
  if (existingQuestions === 0) {
    await prisma.question.createMany({
      data: [
        // Coding Questions
        {
          type: QuestionType.CODING,
          questionText: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
          difficulty: 'EASY',
          topic: 'Arrays',
          language: 'JavaScript',
          constraints: JSON.stringify(['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.']),
          examples: JSON.stringify([
            { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }
          ]),
          hints: JSON.stringify(['A brute force search checks all pairs, O(n^2). Can you do it in O(n) by caching indices?']),
          referenceAnswer: 'function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}',
          companyTags: ['Google', 'Amazon', 'Meta'],
        },
        {
          type: QuestionType.CODING,
          questionText: 'Determine if a string s containing bracket characters is valid (brackets must close in correct order and be of same type).',
          difficulty: 'EASY',
          topic: 'Stack',
          language: 'JavaScript',
          constraints: JSON.stringify(['1 <= s.length <= 10^4', 's consists of brackets only: "()[]{}"']),
          examples: JSON.stringify([
            { input: 's = "()[]{}"', output: 'true' },
            { input: 's = "(]"', output: 'false' }
          ]),
          hints: JSON.stringify(['Use a stack to store opening brackets, pop when a matching closing bracket is encountered.']),
          referenceAnswer: 'function isValid(s) {\n  const stack = [];\n  const pairs = { ")": "(", "}": "{", "]": "[" };\n  for (let char of s) {\n    if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0;\n}',
          companyTags: ['Microsoft', 'Adobe'],
        },
        // MCQ Questions
        {
          type: QuestionType.MCQ,
          questionText: 'Which data structure follows the LIFO (Last In First Out) principle?',
          difficulty: 'EASY',
          topic: 'Stack',
          options: JSON.stringify(['Queue', 'Stack', 'Linked List', 'Binary Tree']),
          referenceAnswer: 'Stack',
          companyTags: ['TCS', 'Infosys'],
        },
        {
          type: QuestionType.MCQ,
          questionText: 'What is the time complexity to insert a node at the beginning of a singly Linked List?',
          difficulty: 'EASY',
          topic: 'Linked List',
          options: JSON.stringify(['O(1)', 'O(log N)', 'O(N)', 'O(N log N)']),
          referenceAnswer: 'O(1)',
          companyTags: ['Accenture', 'Wipro'],
        },
        // Behavioral / Scenario Questions
        {
          type: QuestionType.BEHAVIORAL,
          questionText: 'Tell me about a time when you made a technical mistake on a project. What happened and how did you resolve it?',
          difficulty: 'MEDIUM',
          topic: 'Communication',
          hints: JSON.stringify(['Focus on ownership and accountability.', 'Showcase your troubleshooting methodology.', 'Conclude with what you learned to prevent future occurrences.']),
          referenceAnswer: 'Explain standard situational structure: Situation (critical release), Task (fix DB crash), Action (owned mistake, rolled back version, ran indices patch), Result (restored systems in 10 minutes, set up staging regression testing).',
          companyTags: ['Amazon', 'Meta'],
        },
        {
          type: QuestionType.SYSTEM_DESIGN,
          questionText: 'Design a highly scalable global notification system that supports SMS, Email, and Push Notifications.',
          difficulty: 'HARD',
          topic: 'System Design',
          hints: JSON.stringify(['Need queue architectures like Kafka/RabbitMQ to handle high throughput spikes.', 'Establish third-party gateway retry fallbacks.', 'Implement user preferences and rate limiters.']),
          referenceAnswer: 'Focus on horizontal layers: Client App, Auth & Load Balancers, API Notification Service, Message Queues (Kafka) for buffering, Worker Nodes querying user template databases, Third party dispatchers (Twilio, Sendgrid, APNS), and tracking log stores.',
          companyTags: ['Netflix', 'Uber', 'Google'],
        }
      ],
    });
    console.log('Seeded base questions library.');
  }

  // 4. Create Companies Prep blueprint data
  const existingCompanies = await prisma.companyPrep.count();
  if (existingCompanies === 0) {
    await prisma.companyPrep.createMany({
      data: [
        {
          companyName: 'Google',
          pattern: 'Google interviews look for strong algorithmic thinking, systems design expertise, and "Googliness". Standard loop includes 1 Recruiter Screen, 1 Technical Phone Screen, 3-4 Onsite Coding/Systems interviews, and 1 Googlyness (Behavioral) interview.',
          roadmap: JSON.stringify({
            stages: [
              { name: 'Stage 1: Coding Fluency', topics: ['Trees & Graphs', 'Recursion', 'Complex DP'], weight: '50%' },
              { name: 'Stage 2: Large Scale Systems', topics: ['Distributed Databases', 'Load Balancing', 'Consistent Hashing'], weight: '30%' },
              { name: 'Stage 3: Behavioral Alignment', topics: ['Collaborative leadership', 'Ambigious problem solving', 'Ethical choices'], weight: '20%' }
            ]
          }),
          tips: JSON.stringify([
            'Think out loud: Google interviewers assess your problem-solving process, not just correctness.',
            'Explain time and space complexity before coding.',
            'Dry-run code with sample edge cases on a whiteboard/text editor.'
          ])
        },
        {
          companyName: 'Amazon',
          pattern: 'Amazon puts extreme emphasis on its 16 Leadership Principles. Expect standard Technical Coding tests, System Design, and behavioral questions mapping strictly to Leadership Principles (STAR format required).',
          roadmap: JSON.stringify({
            stages: [
              { name: 'Stage 1: Leadership Principles', topics: ['Customer Obsession', 'Ownership', 'Deliver Results'], weight: '45%' },
              { name: 'Stage 2: DSA Practice', topics: ['Arrays & Hashmaps', 'Graphs & Trees', 'Sorting/Searching'], weight: '35%' },
              { name: 'Stage 3: System Architecture', topics: ['Microservices', 'Cache layers', 'Scalability basics'], weight: '20%' }
            ]
          }),
          tips: JSON.stringify([
            'Memorize the Leadership Principles and prepare at least 2 STAR stories for each.',
            'Focus on scale: Amazon services support hundreds of millions of users.',
            'Write clean, modular code with descriptive variables.'
          ])
        }
      ]
    });
    console.log('Seeded Google/Amazon prep data.');
  }

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error during database seed execution:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
