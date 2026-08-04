import { ai } from '../config/gemini';
import { logger } from '../utils/logger';

// Utility helper to call Gemini API safely
async function callGeminiJSON(prompt: string, fallbackData: object): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    logger.warn('GEMINI_API_KEY missing. Returning mock fallback JSON data.');
    return JSON.stringify(fallbackData);
  }

  try {
    const model = ai.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return text.trim();
  } catch (error) {
    logger.error('Gemini API execution failed. Using mock fallback data.', error);
    return JSON.stringify(fallbackData);
  }
}

// 1. Resume Analyzer Service
export const analyzeResumeText = async (resumeText: string): Promise<{
  atsScore: number;
  grammarScore: number;
  technicalSkills: string[];
  missingSkills: string[];
  formattingFeedback: string[];
  suggestions: string[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
}> => {
  const prompt = `
    You are an expert ATS (Applicant Tracking System) parser and senior tech recruiter.
    Analyze the following resume text content and provide details on ATS performance, formatting quality, grammar accuracy, skills present, missing skills for a standard software engineer role, strengths, weaknesses, and detailed suggestions for improvement.
    
    Resume Text:
    """
    ${resumeText}
    """
    
    You must respond with a JSON object of this structure:
    {
      "atsScore": number (out of 100),
      "grammarScore": number (out of 100),
      "technicalSkills": string[],
      "missingSkills": string[],
      "formattingFeedback": string[],
      "suggestions": string[],
      "summary": string (concise summary of candidate's profile),
      "strengths": string[],
      "weaknesses": string[]
    }
  `;

  const fallback = {
    atsScore: 72,
    grammarScore: 88,
    technicalSkills: ['JavaScript', 'HTML5', 'CSS3', 'React.js', 'Node.js', 'Express.js', 'SQL'],
    missingSkills: ['TypeScript', 'Docker', 'AWS', 'GraphQL', 'Jest', 'CI/CD'],
    formattingFeedback: [
      'Resume layout is clear but missing section divider elements.',
      'Add specific graduation dates and GPA if above 3.5.',
      'Ensure standard font sizes (10-12pt) for descriptions.'
    ],
    suggestions: [
      'Quantify accomplishments (e.g. \"Improved load time by 30%\" instead of \"Made site faster\").',
      'Add projects using TypeScript and Docker to bridge missing gaps.',
      'Include a professional portfolio website link at the header.'
    ],
    summary: 'The resume shows a solid foundation in core full-stack web development using modern JavaScript frameworks. Key projects highlight React and SQL database integrations.',
    strengths: [
      'Good project section detailing real applications.',
      'Clean spelling and grammar throughout core descriptions.',
      'Mentions modern libraries (React, Express).'
    ],
    weaknesses: [
      'Needs more focus on deployment, unit testing, and cloud infrastructure.',
      'Project descriptions are too task-oriented rather than metric/result-oriented.'
    ]
  };

  const responseText = await callGeminiJSON(prompt, fallback);
  try {
    return JSON.parse(responseText);
  } catch (err) {
    logger.error('Failed to parse Gemini resume analysis JSON, returning fallback.', err);
    return fallback;
  }
};

// 2. Answer Evaluation Service (for HR/Technical answers)
export const evaluateAnswer = async (
  question: string,
  studentAnswer: string,
  type: 'HR' | 'TECH',
  context?: string
): Promise<{
  score: number;
  grammarScore: number;
  confidenceScore: number;
  communicationScore: number;
  professionalismScore: number;
  improvedAnswer: string;
  feedback: string;
}> => {
  const prompt = `
    Evaluate this student's response to the following ${type} interview question.
    
    Question: "${question}"
    Student Answer: "${studentAnswer}"
    ${context ? `Additional Context: ${context}` : ''}
    
    Provide scores from 1 to 10 for overall score, grammar, confidence levels based on answer quality/assertiveness, communication delivery, and professionalism. Write a highly detailed improved answer and constructive feedback.
    
    Respond in JSON:
    {
      "score": number (1 to 10),
      "grammarScore": number (1 to 10),
      "confidenceScore": number (1 to 10),
      "communicationScore": number (1 to 10),
      "professionalismScore": number (1 to 10),
      "improvedAnswer": string,
      "feedback": string
    }
  `;

  const fallback = {
    score: 7,
    grammarScore: 8,
    confidenceScore: 7,
    communicationScore: 6,
    professionalismScore: 8,
    improvedAnswer: type === 'HR' 
      ? 'I enjoy working in collaborative team structures because it allows for diverse perspectives. In my previous university project, we divided the engineering targets into front-end and back-end tasks. When a conflict arose regarding API design, we scheduled a whiteboard session to layout both approaches, evaluating them against performance and developer ergonomics. We eventually chose a unified REST payload structure, which helped us deliver the app 2 days ahead of schedule.'
      : 'In React, the Virtual DOM is a lightweight memory representation of the actual DOM. When state changes, React renders the component tree to a virtual DOM, compares it to the previous state using a diffing algorithm (Reconciliation), and batch updates only the changed parts of the real DOM. This minimizes slow DOM manipulation calls, making rendering highly performant.',
    feedback: 'Your answer is conceptually on track. However, you should incorporate the STAR (Situation, Task, Action, Result) method to make your scenario response more impactful. For technical terms, be sure to use precise vocabulary (such as "Reconciliation" or "Diffing algorithm") to demonstrate deep knowledge.'
  };

  const responseText = await callGeminiJSON(prompt, fallback);
  try {
    return JSON.parse(responseText);
  } catch (err) {
    return fallback;
  }
};

// 3. Question Generation Service (for custom filters: MCQ, scenario, behavioral, systems design, coding)
export const generateQuestions = async (
  options: {
    type: 'MCQ' | 'CODING' | 'SCENARIO' | 'BEHAVIORAL' | 'SYSTEM_DESIGN';
    topic: string;
    difficulty: string;
    role: string;
    company?: string;
    count?: number;
  }
): Promise<Array<{
  type: string;
  questionText: string;
  difficulty: string;
  topic: string;
  language?: string;
  constraints?: string[];
  examples?: Array<{ input: string; output: string; explanation?: string }>;
  hints?: string[];
  referenceAnswer?: string;
  options?: string[];
  editorial?: string;
}>> => {
  const qCount = options.count || 3;
  const prompt = `
    Generate ${qCount} interview questions of type "${options.type}" on the topic "${options.topic}" with difficulty level "${options.difficulty}" for a "${options.role}" role ${options.company ? `aiming at ${options.company}` : ''}.
    
    If type is MCQ, include options array and the correct referenceAnswer.
    If type is CODING, include constraints, examples (input, output, explanation), and referenceAnswer (coding implementation).
    If type is SCENARIO, BEHAVIORAL or SYSTEM_DESIGN, include detailed questionText, hints, and referenceAnswer (best practices description).
    
    Respond in JSON:
    {
      "questions": [
        {
          "type": "${options.type}",
          "questionText": string,
          "difficulty": "${options.difficulty}",
          "topic": "${options.topic}",
          "language": string (e.g. "JavaScript", "Python", or "General"),
          "constraints": string[] (optional),
          "examples": [ { "input": string, "output": string, "explanation": string } ] (optional),
          "hints": string[] (optional),
          "referenceAnswer": string,
          "options": string[] (optional),
          "editorial": string (optional)
        }
      ]
    }
  `;

  const fallbackMcqs = {
    questions: [
      {
        type: 'MCQ',
        questionText: 'What is the time complexity of searching for an element in a hash map in the average case?',
        difficulty: options.difficulty,
        topic: options.topic,
        language: 'General',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'],
        referenceAnswer: 'O(1)',
        hints: ['Hash tables map keys directly to bucket indices using a hash function.'],
        editorial: 'On average, hash function lookup takes constant O(1) time. In the absolute worst case (if all keys collide into the same bucket), it degenerates to O(N).'
      },
      {
        type: 'MCQ',
        questionText: 'Which HTTP status code represents a successful resource creation?',
        difficulty: options.difficulty,
        topic: options.topic,
        language: 'General',
        options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
        referenceAnswer: '201 Created',
        hints: ['Used commonly in POST requests when a database record is generated.'],
        editorial: '201 Created status code indicates that the request succeeded and a new resource was successfully created.'
      }
    ]
  };

  const fallbackCoding = {
    questions: [
      {
        type: 'CODING',
        questionText: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
        difficulty: options.difficulty,
        topic: options.topic,
        language: 'JavaScript',
        constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Only one valid answer exists.'],
        examples: [
          { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }
        ],
        hints: ['You can use a hash map to keep track of the complement values and their index as you traverse.'],
        referenceAnswer: 'function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}',
        editorial: 'Using a hash map allows us to perform the lookup in O(1) time rather than O(N^2) double-loop scanning, yielding an overall time complexity of O(N).'
      }
    ]
  };

  const fallbackOthers = {
    questions: [
      {
        type: options.type,
        questionText: options.type === 'SYSTEM_DESIGN' 
          ? 'Design a URL shortening service like TinyURL.'
          : 'Describe a time when you had to resolve a severe technical disagreement within your engineering team.',
        difficulty: options.difficulty,
        topic: options.topic,
        language: 'General',
        hints: options.type === 'SYSTEM_DESIGN'
          ? ['Consider database size estimations', 'Think about hash collision strategies', 'Design caching for popular links']
          : ['Explain the core conflict objectively', 'What action did you take?', 'What was the professional resolution?'],
        referenceAnswer: options.type === 'SYSTEM_DESIGN'
          ? 'Key steps include API endpoints design (POST /shorten, GET /{shortUrl}), Base62 hashing algorithm with auto-increment IDs, caching strategy with Redis, and scaling using database shards.'
          : 'Use the STAR format: state the conflict clearly, explain your communication protocol, focus on business metrics, explain the compromise, and summarize the positive delivery output.'
      }
    ]
  };

  const fallback = options.type === 'MCQ' ? fallbackMcqs : (options.type === 'CODING' ? fallbackCoding : fallbackOthers);
  
  const responseText = await callGeminiJSON(prompt, fallback);
  try {
    const data = JSON.parse(responseText);
    return data.questions || fallback.questions;
  } catch (err) {
    return fallback.questions;
  }
};

// 4. AI Study Roadmap Generator
export const generateRoadmap = async (
  skills: string[],
  weakAreas: string[]
): Promise<{
  weakAreas: string[];
  strongAreas: string[];
  estimatedReadiness: number;
  plan: Array<{
    week: number;
    goal: string;
    topics: string[];
    tasks: string[];
  }>;
}> => {
  const prompt = `
    Generate a personalized study roadmap for a student who wants to pass software engineering interviews.
    Current Skills: ${JSON.stringify(skills)}
    Identified Weak Areas: ${JSON.stringify(weakAreas)}
    
    Structure a 4-week preparation plan. Estimate their overall readiness score (1 to 100) based on their weak vs strong skills.
    
    Respond in JSON:
    {
      "weakAreas": string[],
      "strongAreas": string[],
      "estimatedReadiness": number,
      "plan": [
        {
          "week": number,
          "goal": string,
          "topics": string[],
          "tasks": string[]
        }
      ]
    }
  `;

  const fallback = {
    weakAreas: weakAreas.length ? weakAreas : ['Binary Trees', 'Dynamic Programming', 'System Design'],
    strongAreas: skills.length ? skills : ['HTML/CSS', 'React', 'SQL basics'],
    estimatedReadiness: 58,
    plan: [
      {
        week: 1,
        goal: 'Conquer Data Structures (Trees & Graphs)',
        topics: ['Binary Search Tree', 'DFS & BFS traversals', 'Heaps'],
        tasks: ['Solve 5 tree challenges', 'Implement recursive DFS on tree', 'Watch a mock whiteboard recursion tutorial']
      },
      {
        week: 2,
        goal: 'Deep Dive into Algorithms (DP & Binary Search)',
        topics: ['Memoization vs Tabulation', 'Climbing Stairs DP', 'Binary Search on arrays'],
        tasks: ['Write fibonacci DP optimizations', 'Solve search-in-rotated-sorted-array', 'Implement sliding window template']
      },
      {
        week: 3,
        goal: 'System Design Fundamentals',
        topics: ['Load Balancers', 'SQL vs NoSQL scaling', 'Caching with Redis'],
        tasks: ['Read System Design Primer on GitHub', 'Sketch a chat application architecture diagram', 'Study horizontal scaling strategies']
      },
      {
        week: 4,
        goal: 'Mock Interviews & Behavioral Preparation',
        topics: ['STAR Method', 'Salary Negotiations', 'Full Mock Simulations'],
        tasks: ['Write down stories for 3 key projects', 'Complete 2 AI Mock Interviews on this platform', 'Fix grammar check issues in resume']
      }
    ]
  };

  const responseText = await callGeminiJSON(prompt, fallback);
  try {
    return JSON.parse(responseText);
  } catch (err) {
    return fallback;
  }
};

// 5. Mock Interview Report Generator (evaluates conversation transcripts)
export const generateMockReport = async (
  role: string,
  difficulty: string,
  transcript: Array<{ role: 'interviewer' | 'student'; text: string }>
): Promise<{
  score: number;
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  behaviorScore: number;
  report: {
    suggestions: string[];
    strengths: string[];
    weaknesses: string[];
    overallRating: string;
  };
}> => {
  const prompt = `
    You are an elite interviewer reviewing the transcript of an AI-powered mock interview.
    Evaluate the student's performance based on the transcripts below:
    Role: ${role}
    Difficulty: ${difficulty}
    
    Transcript:
    ${JSON.stringify(transcript)}
    
    Compute a score out of 100 for overall score, technical knowledge, communication clarity, confidence level, and behavior. Provide exact suggestions, strengths, weaknesses, and a final overall rating string.
    
    Respond in JSON:
    {
      "score": number,
      "technicalScore": number,
      "communicationScore": number,
      "confidenceScore": number,
      "behaviorScore": number,
      "report": {
        "suggestions": string[],
        "strengths": string[],
        "weaknesses": string[],
        "overallRating": string
      }
    }
  `;

  const fallback = {
    score: 75,
    technicalScore: 78,
    communicationScore: 70,
    confidenceScore: 80,
    behaviorScore: 72,
    report: {
      suggestions: [
        'Elaborate more on design decisions rather than giving short yes/no responses.',
        'Always start by restating constraints and edge cases.',
        'Speak at a slower pace when discussing complex system architectures.'
      ],
      strengths: [
        'Assertive coding explanations.',
        'Correctly identified time complexity of array sort.',
        'High energy and positive attitude.'
      ],
      weaknesses: [
        'Failed to consider memory overhead of hash map.',
        'Grammar was slightly disjointed during scenario question responses.'
      ],
      overallRating: 'Qualified - Needs Practice on Communication'
    }
  };

  const responseText = await callGeminiJSON(prompt, fallback);
  try {
    return JSON.parse(responseText);
  } catch (err) {
    return fallback;
  }
};
