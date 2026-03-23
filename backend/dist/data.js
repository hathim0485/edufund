"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.donations = exports.campaigns = exports.users = void 0;
// Mock in-memory data store
exports.users = [];
exports.campaigns = [
    {
        id: '1',
        ownerId: 'student1',
        studentName: 'Rahul Sharma',
        courseName: 'B.Tech Computer Science',
        collegeName: 'IIT Delhi',
        purpose: 'Tuition Fees',
        requiredAmountINR: 50000,
        requiredAmountETH: 0.5,
        raisedAmountINR: 25000,
        raisedAmountETH: 0.25,
        description: 'I am pursuing B.Tech in Computer Science at IIT Delhi. Due to financial constraints, I need support for my tuition fees. I have maintained excellent academic performance and am committed to my studies.',
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
        createdAt: new Date('2024-01-15'),
    },
    {
        id: '2',
        ownerId: 'student2',
        studentName: 'Priya Patel',
        courseName: 'MBBS',
        collegeName: 'AIIMS Delhi',
        purpose: 'Books & Study Materials',
        requiredAmountINR: 30000,
        requiredAmountETH: 0.3,
        raisedAmountINR: 15000,
        raisedAmountETH: 0.15,
        description: 'I am a medical student at AIIMS Delhi. I need funds for expensive medical textbooks and study materials. Your support will help me continue my journey to become a doctor.',
        walletAddress: '0x8ba1f109551bD432803012645ac136ddd64DBA72',
        createdAt: new Date('2024-02-01'),
    },
    {
        id: '3',
        ownerId: 'student3',
        studentName: 'Amit Kumar',
        courseName: 'M.Tech Mechanical Engineering',
        collegeName: 'IIT Bombay',
        purpose: 'Research Project',
        requiredAmountINR: 75000,
        requiredAmountETH: 0.75,
        raisedAmountINR: 45000,
        raisedAmountETH: 0.45,
        description: 'I am working on a research project on renewable energy systems. This funding will help me purchase equipment and materials needed for my thesis work.',
        walletAddress: '0x4E9ce36E442e55EcD9025B9a6E0D88485d628A67',
        createdAt: new Date('2024-01-20'),
    },
];
exports.donations = [];
