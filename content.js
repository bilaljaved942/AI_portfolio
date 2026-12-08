// EDIT THIS FILE to update the portfolio. Content follows Bilal's résumé.
window.SITE = {
  profile: {
    name: 'Bilal Javed',
    role: 'AI Engineer',
    city: 'Islamabad, Pakistan',
    timezone: 'Asia/Karachi',
    email: 'bilal.javed942@gmail.com',
    github: 'https://github.com/bilaljaved942',
    linkedin: '',            // add your LinkedIn URL to show the link
    resume: 'assets/Bilal-Javed-Resume.pdf',
    intro: 'I build multi-agent systems, computer vision and voice agents, and take them from model to production.'
  },

  experience: [
    {
      company: 'Adept Tech Solutions', short: 'ATS', role: 'AI Engineer', dates: 'Sep 2026 — Present', place: 'Islamabad',
      points: [
        'Building a multi-agent system that turns plain-English requirements into realistic, rule-compliant synthetic datasets.',
        'LLM agents that convert requirements into structured, verifiable business rules.',
        'A code-generation agent that writes and runs code in a secure sandbox, with automated validation and self-repair.',
        'Cut end-to-end generation time, validated through A/B testing.'
      ],
      tags: ['Multi-agent', 'Code-gen agents', 'Sandboxing', 'Observability']
    },
    {
      company: 'AnnovaSol', role: 'Junior AI Engineer', dates: 'Dec 2025 — Apr 2026', place: 'Islamabad',
      points: [
        'AI voice agents that book doctor appointments over inbound and outbound calls (n8n, Vapi, Twilio, OpenAI, Gemini).',
        'FastAPI services connecting vendor APIs for product sync, inventory and automated purchase orders.',
        'Reusable agents, tools and orchestration for an in-house AI agent platform.'
      ],
      tags: ['Voice agents', 'n8n', 'FastAPI', 'Agent platform']
    },
    {
      company: 'VisionX', role: 'AI Intern', dates: 'Jun 2025 — Aug 2025', place: 'Islamabad',
      points: [
        'Retail shelf monitoring that detects products and empty shelf space.',
        'CNN pneumonia detection from chest X-rays.',
        'Real-time shoplifting detection with object detection and video analytics.'
      ],
      tags: ['Computer vision', 'YOLO', 'CNNs', 'PyTorch']
    }
  ],

  // visual: rx | shoplift | engage | refund (drawn in app.js)
  projects: [
    {
      id: 'rx', title: 'Clinical Prescription Intelligence', kind: 'Multi-agent', visual: 'rx',
      summary: 'Reads a handwritten prescription, checks the medicines and explains the dose to the patient in Urdu audio.',
      points: [
        'Agents extract handwritten prescription details and validate each medicine.',
        'Generates patient-friendly medication instructions.',
        'Google Text-to-Speech reads them aloud in Urdu for elderly and non-technical users.'
      ],
      tags: ['Gemini', 'FastAPI', 'Multi-agent', 'Google TTS']
    },
    {
      id: 'shoplift', title: 'Shoplifting Detection', kind: 'Computer vision', visual: 'shoplift',
      summary: 'Spots suspicious behaviour in store CCTV in real time by pairing object detection with action recognition.',
      points: [
        'YOLO finds people and products; X3D recognises actions across frames.',
        'Dataset preparation, annotation and fine-tuning for real-time surveillance.'
      ],
      tags: ['YOLO', 'X3D', 'OpenCV', 'Deep learning']
    },
    {
      id: 'engage', title: 'Student Engagement Analytics', kind: 'Final year project', visual: 'engage',
      summary: 'Measures classroom engagement from video and turns it into dashboards for instructors.',
      points: [
        'YOLO student detection plus a custom CNN emotion model.',
        'FastAPI + PostgreSQL store engagement metrics; Power BI shows attendance and trends.'
      ],
      tags: ['YOLO', 'CNN', 'FastAPI', 'PostgreSQL', 'Power BI']
    },
    {
      id: 'refund', title: 'Return & Refund Automation', kind: 'AI automation', visual: 'refund',
      summary: 'An AI workflow that reads return requests, checks the order and helps decide on the refund.',
      points: [
        'LLM reasoning over each request with structured outputs.',
        'n8n orchestration across order APIs to cut manual work.'
      ],
      tags: ['n8n', 'OpenAI', 'Gemini', 'FastAPI']
    }
  ],

  // big: true makes a tile larger in the bento grid
  skills: [
    { group: 'AI & Machine Learning', big: true, items: ['Computer Vision', 'Deep Learning', 'LLMs', 'Generative AI', 'RAG', 'Prompt Engineering', 'Transformers', 'Hugging Face', 'PyTorch', 'TensorFlow', 'OpenCV', 'YOLO', 'CNNs', 'Fine-tuning', 'Model Evaluation'] },
    { group: 'Agents & Automation', wide: true, items: ['Multi-Agent Systems', 'Agentic AI', 'LangGraph', 'LangChain', 'n8n', 'LLM-as-Judge', 'Code-Gen Agents', 'Voice Agents', 'Tool Integration'] },
    { group: 'Backend', items: ['FastAPI', 'REST APIs', 'SQLAlchemy', 'Alembic', 'Auth'] },
    { group: 'Cloud & DevOps', items: ['AWS', 'Bedrock', 'Docker', 'GitHub Actions', 'Kubernetes', 'Langfuse'] },
    { group: 'Languages', items: ['Python', 'Java', 'C/C++', 'TypeScript', 'SQL'] },
    { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'DuckDB', 'Supabase', 'Vector DBs'] },
    { group: 'Tools', wide: true, items: ['Git', 'Linux', 'Z3 Solver', 'Vapi', 'Twilio', 'Postman', 'JIRA'] }
  ],

  education: [
    { title: 'BS Computer Science', org: 'FAST NUCES', dates: '2022 — 2026' },
    { title: 'AWS Cloud Foundation', org: 'Simplilearn', dates: '2025 — 2026' },
    { title: 'Deep Learning Specialization', org: 'DeepLearning.AI', dates: '2025' },
    { title: 'AI Python for Everybody', org: 'Coursera', dates: '2024' }
  ]
};
