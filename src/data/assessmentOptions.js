export const EDUCATION_LEVELS = [
  'High School (10th Grade)',
  'Higher Secondary (11th–12th Grade)',
  'Diploma / Vocational',
  'Undergraduate (Bachelor’s)',
  'Postgraduate (Master’s)',
]

export const ACADEMIC_STREAMS = [
  'Science (PCM - Physics, Chemistry, Math)',
  'Science (PCB - Physics, Chemistry, Biology)',
  'Computer Science / IT',
  'Commerce / Business',
  'Arts / Humanities',
  'Design / Fine Arts',
  'Engineering / Polytechnic',
  'Other / Undecided',
]

export const ACADEMIC_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Statistics',
  'Economics',
  'Accountancy',
  'Business Studies',
  'English & Literature',
  'History & Civics',
  'Political Science',
  'Psychology',
  'Sociology',
  'Fine Arts & Design',
  'Media Studies',
  'Environmental Science',
  'Physical Education',
]

export const INTEREST_CATEGORIES = [
  {
    id: 'creative',
    label: 'Creative',
    description: 'Visual expression, storytelling, audio, and design pursuits',
    items: [
      'Drawing',
      'Painting',
      'Photography',
      'Music',
      'Writing',
      'Graphic design',
      'Video editing',
    ],
  },
  {
    id: 'technology',
    label: 'Technology',
    description: 'Building software, intelligent systems, hardware, and digital exploration',
    items: [
      'Coding',
      'Artificial Intelligence',
      'Robotics',
      'Gaming',
      'Technology exploration',
    ],
  },
  {
    id: 'sports',
    label: 'Sports & Outdoors',
    description: 'Physical fitness, team athletics, endurance, and outdoor challenges',
    items: [
      'Cricket',
      'Football',
      'Fitness',
      'Athletics',
      'Outdoor activities',
    ],
  },
  {
    id: 'business',
    label: 'Business',
    description: 'Ventures, market strategy, capital, operations, and persuasion',
    items: [
      'Entrepreneurship',
      'Marketing',
      'Finance',
      'Management',
      'Sales',
    ],
  },
  {
    id: 'social',
    label: 'Social & Leadership',
    description: 'Working with people, mentoring, advocacy, and community impact',
    items: [
      'Public speaking',
      'Teaching',
      'Leadership',
      'Volunteering',
      'Teamwork',
    ],
  },
  {
    id: 'research',
    label: 'Research and Learning',
    description: 'Inquiry, experimentation, human behavior, and analytical curiosity',
    items: [
      'Scientific research',
      'Reading',
      'Psychology',
      'Problem-solving',
      'Innovation',
    ],
  },
]

export const SKILL_DEFINITIONS = [
  {
    key: 'technical',
    label: 'Technical skills',
    description: 'Using software, tools, programming, quantitative methods, or domain machinery',
  },
  {
    key: 'communication',
    label: 'Communication',
    description: 'Explaining ideas clearly in writing, presentations, and active listening',
  },
  {
    key: 'creativity',
    label: 'Creativity',
    description: 'Generating original concepts, visual compositions, or novel approaches',
  },
  {
    key: 'problemSolving',
    label: 'Problem-solving',
    description: 'Breaking down unfamiliar challenges and finding practical solutions',
  },
  {
    key: 'leadership',
    label: 'Leadership',
    description: 'Taking initiative, motivating peers, and guiding group decisions',
  },
  {
    key: 'teamwork',
    label: 'Teamwork',
    description: 'Collaborating reliably, resolving conflicts, and supporting shared goals',
  },
  {
    key: 'criticalThinking',
    label: 'Critical thinking',
    description: 'Evaluating evidence objectively, spotting assumptions, and reasoning logically',
  },
]

export const PROFICIENCY_LEVELS = [
  { value: 1, label: 'Beginner', hint: 'Just getting started' },
  { value: 2, label: 'Developing', hint: 'Basic familiarity' },
  { value: 3, label: 'Competent', hint: 'Comfortable in projects' },
  { value: 4, label: 'Proficient', hint: 'Strong & consistent' },
  { value: 5, label: 'Advanced', hint: 'Can mentor others' },
]

export const PERSONALITY_QUESTIONS = [
  {
    key: 'workEnvironment',
    label: 'Preferred working environment',
    options: [
      { value: 'tech_lab', label: 'Modern tech workspace or remote flexibility' },
      { value: 'research_lab', label: 'Laboratory, clinic, or structured research setting' },
      { value: 'corporate', label: 'Corporate office, boardroom, or financial hub' },
      { value: 'studio', label: 'Creative studio, media house, or collaborative hub' },
      { value: 'field', label: 'Dynamic fieldwork, outdoors, or public institutions' },
    ],
  },
  {
    key: 'collaborationStyle',
    label: 'Independent or team-based working',
    options: [
      { value: 'independent', label: 'Mostly independent deep work' },
      { value: 'balanced', label: 'Balanced mix of solo focus and team syncs' },
      { value: 'team', label: 'Highly collaborative team environment' },
    ],
  },
  {
    key: 'taskPreference',
    label: 'Creative or analytical tasks',
    options: [
      { value: 'analytical', label: 'Data, logic, systems, and structured analysis' },
      { value: 'hybrid', label: 'Blend of creative design and analytical thinking' },
      { value: 'creative', label: 'Open-ended ideation, design, and expression' },
    ],
  },
  {
    key: 'learningStyle',
    label: 'Practical or theoretical learning',
    options: [
      { value: 'practical', label: 'Hands-on building, labs, and real-world practice' },
      { value: 'balanced', label: 'Equal mix of concepts and applied projects' },
      { value: 'theoretical', label: 'Deep conceptual reading, theory, and research' },
    ],
  },
  {
    key: 'riskPreference',
    label: 'Risk-taking preferences',
    options: [
      { value: 'low', label: 'Prefer clear structure, stability, and predictable paths' },
      { value: 'moderate', label: 'Open to calculated risks with steady growth' },
      { value: 'high', label: 'Energized by uncertainty, startups, and bold experiments' },
    ],
  },
  {
    key: 'preferredActivity',
    label: 'Preferred work activities',
    options: [
      { value: 'building', label: 'Building systems, software, or engineered products' },
      { value: 'helping', label: 'Helping, treating, teaching, or advising people' },
      { value: 'leading', label: 'Leading teams, strategy, or business ventures' },
      { value: 'creating', label: 'Designing visuals, stories, media, or experiences' },
      { value: 'investigating', label: 'Investigating scientific or policy questions' },
    ],
  },
]
