import React, { useState } from 'react';
import { 
  Award, Sparkles, BookOpen, AlertCircle, Play, 
  ChevronRight, Calendar, Info, HelpCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const CompanyPrep: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState('Google');

  const companiesList = [
    'Google', 'Amazon', 'Microsoft', 'Adobe', 'Meta', 
    'Oracle', 'Flipkart', 'Goldman Sachs', 'Infosys', 'TCS', 
    'Wipro', 'Accenture'
  ];

  const companyDetails: { [key: string]: any } = {
    Google: {
      pattern: 'Google interviews look for strong algorithmic depth, scalability logic, and googliness (behavioral alignment). Standard loops include 1 recruiter check, 1 technical phone screen, and 4 onsite interviews.',
      stages: [
        { name: 'Algorithmic Fluency', topics: 'Trees, Graphs, DP, Heap structures', weight: '50%' },
        { name: 'System Design', topics: 'Consistent hashing, Sharding, Caching layers', weight: '30%' },
        { name: 'Googliness', topics: 'Ethical judgment, Collaboration, Adaptability', weight: '20%' },
      ],
      tips: [
        'Think out loud: interviewers assess your logic stream, not just solutions.',
        'Detail space and time complexities before typing any code.',
        'Dry run code with sample edge cases on a whiteboard/text editor.'
      ]
    },
    Amazon: {
      pattern: 'Amazon puts severe emphasis on its 16 Leadership Principles. Expect technical code assessments, system architecture, and behavioral questions mapping strictly to Leadership Principles.',
      stages: [
        { name: 'Leadership Principles', topics: 'Customer Obsession, Ownership, STAR scenarios', weight: '45%' },
        { name: 'DSA practice', topics: 'Arrays, Hashmaps, Graph search templates', weight: '35%' },
        { name: 'System Architecture', topics: 'Microservices, Message Queues (Kafka), Scaling', weight: '20%' },
      ],
      tips: [
        'Prepare at least 2 STAR format project stories for each Leadership Principle.',
        'Focus on customer-centric metrics (response times, cost efficiencies).',
        'Solve array and hash lookup optimizations.'
      ]
    },
    Microsoft: {
      pattern: 'Microsoft values solid software engineering foundations, design patterns, and debugging. Loops include coding, object-oriented design, and product-mindset behavioral questions.',
      stages: [
        { name: 'Core Coding', topics: 'Linked Lists, Strings, Binary Search', weight: '40%' },
        { name: 'Object Oriented Design', topics: 'Design patterns, UML, Interface structures', weight: '35%' },
        { name: 'Behavioral & Fit', topics: 'Growth mindset, Conflict resolution', weight: '25%' },
      ],
      tips: [
        'Focus on writing readable, production-grade code with descriptive variables.',
        'Understand trade-offs between OOP inheritance and composition.',
        'Explain how you handle ambiguous technical requirements.'
      ]
    },
    TCS: {
      pattern: 'TCS technical tests focus on basic programming concepts, SQL queries, database keys, networking, and aptitude. Standard loops include 1 online test, 1 technical interview, and 1 HR interview.',
      stages: [
        { name: 'Aptitude & Coding', topics: 'C/C++/Java basics, Strings, Array sorting', weight: '40%' },
        { name: 'DBMS & SQL', topics: 'Joins, Indexes, Normalization', weight: '30%' },
        { name: 'HR/Managerial', topics: 'Relocation preferences, Core projects', weight: '30%' },
      ],
      tips: [
        'Explain OOP concepts clearly with examples (Polymorphism, Abstraction).',
        'Practice basic SQL queries (e.g. Find Nth highest salary).',
        'Demonstrate good verbal communication and interest in learning new technologies.'
      ]
    }
  };

  const currentDetails = companyDetails[selectedCompany] || companyDetails['Google'];

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Company Preparation</h1>
        <p className="text-slate-400 text-xs mt-1">Access recruiters blueprints, test patterns, recommended stages, and target optimal mock scenarios.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Side: Companies tabs */}
        <div className="lg:col-span-1 glass p-5 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-200">Recruiting Blueprints</h3>
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-thin">
            {companiesList.map((comp) => (
              <button
                key={comp}
                onClick={() => setSelectedCompany(comp)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold text-left border transition-all shrink-0 ${
                  selectedCompany === comp 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                    : 'bg-slate-950/60 border-slate-850 text-slate-400 hover:text-slate-200'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Company Details */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass p-8 rounded-3xl space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-200 flex items-center gap-2">
                  <Award className="w-5.5 h-5.5 text-indigo-500" /> {selectedCompany} Prep Sheet
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Recruiting Blueprint & Study weightings</p>
              </div>

              <Link
                to="/mock-interview"
                className="px-4.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all shadow-lg flex items-center gap-1.5 self-start"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Target {selectedCompany} Mock
              </Link>
            </div>

            {/* Pattern overview */}
            <div className="space-y-2">
              <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Interview Pattern & Loops</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{currentDetails.pattern || 'Standard hiring includes technical tests, coding worksheets, system design challenges, and behavioral evaluations.'}</p>
            </div>

            {/* Recommended stage weightages */}
            <div className="space-y-3">
              <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Topic Weighting Blueprint</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(currentDetails.stages || [
                  { name: 'Core DSA Coding', topics: 'Arrays, Strings, LinkedLists', weight: '40%' },
                  { name: 'Technical Concepts', topics: 'DBMS, Networking, API designs', weight: '30%' },
                  { name: 'Behavioral Fit', topics: 'STAR story frameworks', weight: '30%' }
                ]).map((stage: any, i: number) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-800/20 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{stage.name}</div>
                      <div className="text-xs text-slate-350 mt-1">{stage.topics}</div>
                    </div>
                    <div className="text-lg font-bold text-indigo-400 mt-4">{stage.weight}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* General Tips */}
            <div className="space-y-3 pt-6 border-t border-slate-800/80">
              <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Expert Interview Guidelines</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                {(currentDetails.tips || [
                  'Study basic OOP and database concepts.',
                  'Explain your projects clearly with STAR storytelling.',
                  'Practice core language syntax patterns (JavaScript/Java/C++).'
                ]).map((tip: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
export default CompanyPrep;
