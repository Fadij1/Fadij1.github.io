export const personalInfo = {
  name: "Fady John Fayek", 
//  studentId: "22P0051",
  headline: "Software Engineering Student building Data Science, Machine Learning and AI Systems",
  // Hero line "builds ..." cycles through these, in order
  rotatingWords: ["predictive models", "AI agents", "intelligent systems"],
  // Pop-up under the Fady.dev logo pointing visitors to the hidden terminal
  terminalHint: {
    title: "Psst —",
    message: "there's a working terminal tucked behind Fady.dev.",
  },
  email: "fadijohn9@gmail.com", 
  phone: "+201211483304", 
  dateOfBirth: "2004-02-21", 
  nationality: "Egyptian",
  location: "Heliopolis, Cairo", 
  linkedin: "https://www.linkedin.com/in/fady-john-fayek-9439801a7", 
  github: "https://github.com/Fadij1", 
  resumeUrl: "/resume.pdf?v=2", // bump v each time resume.pdf changes, so browsers skip the cached copy 
  education: [
    {
      school: "Ain Shams University", 
      degree: "Software Engineering", 
      period: "09/2022 - 07/2027", 
      location: "Cairo, Egypt",
      gpa: "3.15/4" 
    },
    {
      school: "College de la Sainte Famille", 
      degree: "Graduate", 
      period: "09/2008 - 07/2022",
      location: "Cairo, Egypt"
    }
  ],
  languages: [
    { name: "Arabic", proficiency: "Native" },
    { name: "English", proficiency: "IELTS B2 Academic" },
    { name: "French", proficiency: "Delf B2" }
  ]
};

// In the order of the /lab book: the main data science and AI projects, then everything else
export const projects = [
  {
    id: "india-air-quality",
    title: "India Air Quality Analytics",
    date: "12/2026",
    category: "Data Science",
    hook: "Big Data Analytics course: 435,000 pollution records, cleaned, tested, clustered and forecast in R.",
    tech: ["R", "Hypothesis Testing", "Linear Regression", "K-Means", "SARIMA"],
    description: "Team project analysing 435,742 air quality records from across India (1987-2015) in R. An audited cleaning pipeline fixes labels, city names and outliers and keeps 417,099 rows. On top of it: exploratory analysis by state, season and area type, Welch t-test and ANOVA on NO2 levels, a regression model for particulate matter (RSPM), K-Means clustering into three pollution regimes, and a SARIMA model that forecasts the national RSPM average 24 months ahead.",
    architectureDetails: ["Audited Cleaning Pipeline", "ANOVA & K-Means Clustering", "24-Month SARIMA Forecast"],
    demoType: "ml-flow"
  },
  {
    id: "app-rating-predictor",
    title: "App Rating & Success Predictor",
    date: "05/2025",
    category: "Machine Learning",
    hook: "Machine Learning & Deep Learning ensemble model.",
    tech: ["Machine Learning", "Deep Learning", "Random Forest"],
    description: "Developed a hybrid Random Forest-Deep Learning ensemble with stacking regression to predict Google Play Store app ratings, leveraging advanced feature engineering, text processing, and large-scale data analysis for improved accuracy.",
    architectureDetails: ["Hybrid Ensemble Model", "Stacking Regression", "Feature Engineering"],
    demoType: "ml-flow"
  },
  {
    id: "nova-chatbot",
    title: "Nova: Support Chatbot with Human Handoff",
    date: "12/2026",
    category: "NLP",
    hook: "NLP course project: understands 35 intents and knows when to call a human.",
    tech: ["Python", "PyTorch", "Transformers", "spaCy", "scikit-learn"],
    description: "A task-oriented customer support chatbot. An ensemble built around a fine-tuned RoBERTa model recognises 35 intents (0.99 macro-F1 on the test set), and a BERT tagger extracts details such as order numbers and devices. Policy questions are answered from a knowledge base with hybrid retrieval, a cross-encoder re-ranker and an extractive reader. When a customer is frustrated or asks for a person, Nova hands the conversation to an agent with a ticket and an automatic summary.",
    architectureDetails: ["Intent & Slot Models", "Retrieval & Re-ranking", "Sentiment-Aware Handoff"],
    demoType: "dl-flow"
  },
  {
    id: "YOLO",
    title: "License Plate Detection & Recognition (YOLOv8)", 
    date: "04/2026",
    category: "Deep Learning",
    hook: "Deep learning & computer vision: Egyptian license plate extraction and character recognition.",
    tech: ["Python", "YOLOv8", "OpenCV", "PyTorch", "EasyOCR"], 
    description: "Egyptian car license plate extraction by applying filters and object detection using computer vision, then recognising characters and objects using deep learning. Built with a YOLOv8 detector, OpenCV preprocessing, PyTorch training, and EasyOCR text extraction.", 
    architectureDetails: ["YOLOv8 Model Architecture", "OpenCV Image Preprocessing", "EasyOCR Text Extraction"],
    demoType: "dl-flow"
  },
  {
    id: "jarvis-assistant",
    title: "J.A.R.V.I.S. Personal AI Assistant",
    date: "11/2026",
    category: "AI Agents",
    hook: "A bilingual voice assistant that can control your laptop.",
    tech: ["Python", "FastAPI", "faster-whisper", "MCP", "Next.js"],
    description: "A voice assistant for Windows, still in active development. A wake word starts it, faster-whisper transcribes mixed Arabic and English speech on the GPU, and an LLM router (Groq, with OpenRouter as fallback) answers and calls tools through MCP servers for files, apps and system control. High-risk actions wait for approval, facts are remembered between sessions in SQLite, and a 3D particle HUD built with Next.js and Tauri reacts to its voice.",
    architectureDetails: ["Voice Pipeline on the GPU", "MCP Tools with a Safety Gate", "Memory Across Sessions"],
    demoType: "architecture"
  },
  {
    id: "distributed-load-balancer",
    title: "Distributed Load Balancing System for AI Workloads",
    date: "04/2026",
    category: "AI Engineering",
    hook: "Distributed Computing course: load-balanced LLM inference and RAG.",
    tech: ["LLM Inference", "RAG", "Load Balancing", "GPU Scheduling"],
    description: "Developed a distributed computing system for Large Language Model (LLM) inference and RAG, implementing load balancing (Round Robin, Least Connections) and GPU task scheduling to optimize performance and resource utilization.",
    architectureDetails: ["Round Robin / Least Connections", "GPU Task Scheduling", "LLM Inference & RAG"],
    demoType: "architecture"
  },
  {
    id: "dino-agent",
    title: "Autonomous Dino Run Agent", 
    date: "11/2025",
    category: "Reinforcement Learning",
    hook: "Reinforcement Learning (AI) using Q-Learning.",
    tech: ["Python", "Q-Learning", "PyGame"], 
    description: "Developed a Python Q-Learning agent for the Chrome Dino game with a custom PyGame environment, dynamic state representation, and an Epsilon-Greedy strategy for autonomous optimal gameplay.", 
    architectureDetails: ["Dynamic State Representation", "Epsilon-Greedy Strategy", "Reward Mapping"],
    demoType: "rl-flow"
  },
  {
    id: "spacex-landing",
    title: "SpaceX Falcon 9 Landing Prediction",
    date: "04/2026",
    category: "Data Science",
    hook: "IBM Data Science capstone: will the first stage land?",
    tech: ["Python", "scikit-learn", "Pandas", "Plotly Dash", "Folium"],
    description: "Capstone of the IBM Data Science certificate, from raw data to prediction. Launch records are collected from the SpaceX API and scraped from Wikipedia, cleaned and turned into features, then explored with charts, a Folium map of the launch sites and an interactive Plotly Dash dashboard. Logistic regression, SVM, decision tree and KNN classifiers are tuned with cross-validated grid search; the best reach 89% accuracy on held-out launches.",
    architectureDetails: ["API & Web Scraping", "Folium Map & Dash Dashboard", "Grid-Searched Classifiers"],
    demoType: "ml-flow"
  },
  {
    id: "elearning-platform",
    title: "E-Learning & Career Platform (ASP.NET MVC)",
    date: "08/2025",
    category: "Web",
    hook: "MCV internship Capstone Project.",
    tech: ["ASP.NET Core MVC", "SQL Server", "Python", "Flask", "Gemini AI"],
    description: "Developed a full-featured LMS with ASP.NET Core MVC and SQL Server, including role-based portals, instructor dashboards, career simulation, secure admin panel, and an interactive Python Flask chatbot for web-based queries.",
    architectureDetails: ["Role-based Portals", "Secure Admin Panel", "AI Chatbot Integration"],
    demoType: "architecture"
  },
  {
    id: "marketplace",
    title: "Online Marketplace (MERN Stack)", 
    date: "12/2025",
    category: "Web",
    hook: "Full-Stack Web Application.",
    tech: ["React.js", "Node.js", "MongoDB", "JWT"], 
    description: "Architected a full-featured MERN e-commerce platform with role-based access, secure JWT authentication, RESTful APIs for product and order management, and a Super User dashboard for real-time monitoring and system control.", 
    architectureDetails: ["Role-based Access Control", "REST API architecture", "Real-time monitoring panel"],
    demoType: "architecture"
  },
  {
    id: "aegis",
    title: "Aegis Protocol: Reliable UDP Transport", 
    date: "12/2025",
    category: "Networking",
    hook: "Engineered a reliable application-layer protocol over UDP.",
    tech: ["Python", "Socket Programming", "UDP"], 
    description: "Engineered a reliable application-layer protocol over UDP with Stop-and-Wait ARQ, optimized binary packet design under strict MTU constraints, robust error control, and a custom simulation environment to validate performance under packet loss and latency.", 
    architectureDetails: ["Stop-and-Wait ARQ", "Binary Packet Constraints", "Packet Loss Simulation"],
    demoType: "network-flow"
  },
  {
    id: "door-locker",
    title: "Embedded Door Locker Security System", 
    date: "12/2025",
    category: "Embedded",
    hook: "Dual-ECU security system on Tiva C.",
    tech: ["Embedded C", "ARM Cortex-M", "UART"], 
    description: "Designed and implemented a dual-ECU security system on Tiva C microcontrollers with UART-based communication, hardware abstraction for peripherals, and integrated safety features including auto-lock, password retry, and alarm mechanisms.", 
    architectureDetails: ["Dual-ECU Design", "UART Communication", "Hardware Abstraction Layer"],
    demoType: "hardware-flow"
  },
  {
    id: "dc-motor-control",
    title: "DC Motor Position Control System",
    date: "05/2025",
    category: "Embedded",
    hook: "Control Engineering Course: PID-controlled feedback system.",
    tech: ["Arduino", "MATLAB", "Simulink", "PID Control"],
    description: "Built a PID-controlled feedback system with Arduino for precise DC motor positioning, tuning parameters via MATLAB/Simulink to optimize response and minimize error for the Control Engineering Course.",
    architectureDetails: ["PID Controller", "Feedback Loop", "Parameter Tuning"],
    demoType: "hardware-flow"
  },
  {
    id: "washing-machine",
    title: "Washing Machine Control System",
    date: "12/2024",
    category: "Embedded",
    hook: "Electronic Design Automation Course: Verilog-based control system.",
    tech: ["Verilog", "QuestaSim", "State Machines"],
    description: "Designed and simulated a Verilog-based digital control system with state machines for washing machine cycles, verifying timing and logic correctness using QuestaSim for the Electronic Design Automation Course.",
    architectureDetails: ["Finite State Machine", "Timing Verification", "Logic Simulation"],
    demoType: "hardware-flow"
  },
  {
    id: "mips-processor",
    title: "MIPS Processor Design",
    date: "05/2024",
    category: "Embedded",
    hook: "Computer Organization and Architecture Course: MIPS processor in VHDL.",
    tech: ["VHDL", "Xilinx Vivado"],
    description: "Designed and implemented a basic MIPS processor in VHDL using Xilinx Vivado, successfully simulating instruction execution for the Computer Organization and Architecture Course.",
    architectureDetails: ["Instruction Execution", "VHDL Implementation", "Hardware Simulation"],
    demoType: "hardware-flow"
  }
];

export const experience = [
  {
    role: "Salesforce Developer Intern",
    company: "Emaar Misr - Cairo, Egypt",
    period: "08/2026 - 09/2026",
    details: "Developed a custom property recommendation engine using Salesforce Apex to optimize the sales team's workflow. By automating the matching process between client preferences and available real estate inventory, the system enabled sales agents to deliver highly personalized and data-driven property suggestions."
  },
  {
    role: "Software Development Intern", 
    company: "MCV (Manufacturing Commercial Vehicles) - Cairo, Egypt", 
    period: "07/2025 - 08/2025", 
    details: "Collaborated on full-stack development of \"LuIZ,\" a course registration web app using ASP.NET Core MVC with CSHTML/Bootstrap frontend, integrated a real-time Python/Flask AI chatbot with Google Gemini, implemented internal APIs, and delivered the project in an agile team environment." 
  },
  {
    role: "ACE Summer School Program", 
    company: "University Of East London - London, United Kingdom", 
    period: "07/2024", 
    details: "Gained hands-on experience with AWS and Azure for IoT and Smart City solutions, performed large-scale data processing with PySpark and Python visualizations, and collaborated internationally to design and present innovative urban analytics projects." 
  }
];

export const certificatesAndVolunteering = [
  "Big Data and Data Visualization (On Site) By University of East London",
  "IBM Data Science By Coursera",
  "Artificial Intelligence By National Telecommunication Institute",
  "Introduction to Generative AI Learning Path By Coursera",
  "Embedded Systems Level 1 By Edges Academy",
  "ASU Career Center Volunteer By University of Ain Shams"
];

export const skills = {
  "Data Science & ML": ["Pandas", "NumPy", "scikit-learn", "PyTorch", "PySpark", "Plotly Dash", "Folium", "Hypothesis Testing", "Time Series Forecasting"],
  "AI Engineering": ["Transformers", "RAG", "MCP", "LLM APIs", "spaCy", "YOLOv8", "OpenCV", "faster-whisper", "n8n"],
  Languages: ["Python", "R", "MS-SQL", "Java", "C++", "C", "JavaScript", "Apex", "MATLAB"], 
  Web: ["Next.js", "Laravel", "React.js", "Node.js", "Express.js","Lightning Web Components(LWC)", "MongoDB","SOQL", "JWT Auth", "REST APIs"], 
  Embedded: ["Embedded C", "ARM Cortex-M (Tiva C)", "UART", "I2C", "GPIO", "timers", "ISRs"], 
  Tools: ["Git/GitHub", "Jira", "Docker","Salesforce", "VS Code", "Postman", "MATLAB", "Simulink", "Xilinx Vivado", "QuestaSim"], 
  "Soft Skills": ["Agile Methodology", "Technical Leadership", "Cross-functional Collaboration", "Problem Solving"] 
};

// Technical notes live in ./notes.js
