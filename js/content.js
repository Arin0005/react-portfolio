import { maintenancePaper, railResult, railLimitation, modelResults, graphLimitation } from "./evidence.js";

// Add public asset paths relative to index.html. Leave unknown fields empty.
export const cv = "",
  endDate = "",
  email = "arinthamke@gmail.com";
export const events = [
  {
    date: "Dec 2026",
    title: "MongoDB quiz",
    place: "Twilio × MongoDB User Group, Dublin",
    rank: "2nd place",
    detail: "I placed second in the MongoDB quiz during the Dublin workshop.",
    photo: "",
    certificate: "",
  },
  {
    date: "Apr 2026",
    title: "IISTEM conference",
    place: "Kalyan, India",
    rank: "Publication",
    detail:
      "My paper on predictive maintenance using IoT appeared in the conference proceedings.",
    photo: "",
    link: maintenancePaper,
  },
  {
    date: "2025",
    title: "TechJam 3.0",
    place: "Patkar College",
    rank: "2nd & 3rd",
    detail: "Second in ML model building and third in Clash of Codes (DSA).",
    photo: "",
    certificate: "",
  },
  {
    date: "Jan 2025",
    title: "Hack-it-Out",
    place: "Thakur College",
    rank: "1st place",
    detail: "I placed first in algorithm development at Hack-it-Out.",
    photo: "",
    certificate: "",
  },
];
export const jobs = [
  [
    "Jul 2026" + (endDate ? " – " + endDate : "") + " · Mumbai",
    "Pimple & Associates",
    "AI Full Stack Developer Intern",
    "I built internal web applications with React and Python, integrated Flask and Django features and maintained a PHP and SQL client site.",
  ],
  [
    "Sep – Nov 2025 · Remote",
    "Uptricks Services",
    "Machine Learning Intern",
    "I prepared data, engineered features and trained models with Pandas and scikit-learn.",
    ["TensorFlow", "PyTorch"],
  ],
  [
    "May – Sep 2025 · Remote",
    "Bilwg",
    "React Web Developer Intern",
    "I built reusable React components and hooks, integrated Firebase authentication and kept data in sync.",
  ],
];
export function jobDescription(description, explored = []) {
  return explored.length ? description + " I also explored " + explored.join(" and ") + "." : description;
}
export const education = [
  [
    "2026 – 2027 · In progress",
    "Dublin Business School",
    "MSc Artificial Intelligence",
    "Dublin, Ireland",
  ],
  [
    "May 2026 · Graduated",
    "Universal College of Engineering",
    "BE Artificial Intelligence and Machine Learning",
    "Mumbai University · CGPA 7.63/10",
  ],
];
const git = "https://github.com/";
export const projects = [
  {
    id: "health",
    accent: "#269b83",
    title: "Smart Health report analyzer",
    category: "Applied AI",
    image: "pulse.webp",
    tools: "Rules,MiniLM,Gemini,Colab",
    summary:
      "I prototyped a tool that explains health reports using synthetic data.",
    problem: "How can a reader make sense of a health report?",
    flow: [
      "Synthetic report",
      "Rules + MiniLM retrieval",
      "Gemini explanation",
    ],
    method:
      "Rules and MiniLM retrieve relevant context for Gemini to generate an explanation.",
    role: "I prototyped the explainer in Colab.",
    limits:
      "Synthetic data only. The prototype does not establish performance on real reports.",
  },
  {
    id: "weather",
    accent: "#438cdb",
    title: "Irish Rail delays and weather",
    category: "Data engineering",
    image: "1.webp",
    tools: "Python,Oracle,ETL,Streamlit",
    summary:
      "I designed and tested a pipeline that connects train movements with weather records.",
    problem: "How do weather conditions relate to train delays?",
    flow: ["Train + weather data", "Python ETL → Oracle", "Streamlit analysis"],
    method:
      "Python loads services and movements into Oracle. Separate joins preserve weather observations for arrivals and departures.",
    role: "I set the requirements, designed the workflow, tested it and analysed the data. ChatGPT and Claude generated the code.",
    result: railResult,
    limits: railLimitation,
    repo:
      git +
      "Arin0005/CA02-Programming-for-Data-Analysis-DBS/tree/oracle-integration",
  },
  {
    id: "maintenance",
    accent: "#d4823c",
    title: "Predictive maintenance",
    category: "Machine learning",
    image: "5.webp",
    tools: "Python,CNN-LSTM,Flask,scikit-learn",
    summary: "I used sensor data to estimate equipment life and detect faults.",
    problem:
      "Can sensor readings reveal faults and estimate remaining equipment life?",
    flow: [
      "IoT sensor readings",
      "CNN-LSTM + voting ensemble",
      "Life estimate + faults",
    ],
    method:
      "I combined a CNN-LSTM for remaining life estimation with a voting ensemble using Random Forest, XGBoost, LightGBM, SVM and Gradient Boosting for fault detection.",
    role: "I developed the hybrid model framework.",
    result: modelResults.maintenance,
    repo: git + "Arin0005/Predictive-Maintenance-Dahsboard",
    paper: maintenancePaper,
  },
  {
    id: "seva",
    accent: "#ba6581",
    title: "Local Seva",
    category: "Software",
    image: "8.webp",
    tools: "React,Node.js,SQL",
    summary: "I led front-end development for a local services platform.",
    problem: "How can people explore local services in one place?",
    flow: ["React interface", "Node.js backend", "SQL database"],
    method: "State-managed React views connect to the backend APIs.",
    role: "I led the front end and designed the relational schema.",
    repo: git + "Harish-tig/LocalSeva",
  },
  {
    id: "graph",
    accent: "#9868cf",
    title: "Disease graph study",
    category: "Graph learning",
    image: "2.webp",
    tools: "Neo4j,scikit-learn",
    summary: "I tested whether graph relationships improved predictions.",
    problem: "Do graph features improve classification over a baseline?",
    flow: ["Neo4j graph", "Graph features", "Classifier evaluation"],
    method:
      "I compared classification using graph features with a baseline in scikit-learn.",
    role: "My teammate built the graph. I analysed the data.",
    result: modelResults.graph,
    limits: graphLimitation,
  },
  {
    id: "credit",
    accent: "#6885c4",
    title: "Credit card default",
    category: "Machine learning",
    image: "3.webp",
    tools: "Train/test split,Undersampling",
    summary: "I explored credit card default with imbalanced data.",
    problem:
      "How can a model learn from rare defaults without distorting its test set?",
    flow: ["Credit records", "Train / test split", "Resample training only"],
    method:
      "I split the data before undersampling and kept the original test distribution intact.",
  },
  {
    id: "madad",
    accent: "#e0815d",
    title: "Rail Madad",
    category: "Computer vision",
    image: "6.webp",
    tools: "MobileNetV2,Django,MongoDB,REST APIs",
    summary:
      "I trained and integrated a model that classifies rail complaints.",
    problem: "How can a complaint reach the right department?",
    flow: ["Complaint image", "MobileNetV2", "Django REST routing"],
    method:
      "The classifier identifies the anomaly and the REST API routes the alert to the relevant department.",
    role: "I trained the classifier and integrated it with Django.",
    repo: git + "Harish-tig/Rail_Madad",
  },
  {
    id: "waste",
    accent: "#62954f",
    title: "Waste classifier",
    category: "Computer vision",
    image: "7.webp",
    tools: "TensorFlow,OpenCV,CNN,Keras",
    summary: "I built a model that identifies waste materials from images.",
    problem: "Can a photo identify the type of waste?",
    flow: ["Waste image", "CNN classification", "Material category"],
    method:
      "I used data augmentation and transfer learning to train a convolutional neural network.",
    result: modelResults.waste,
    repo: git + "Arin0005/Waste-Classifier-Ml-Model",
  },
  {
    id: "resolution",
    accent: "#358f91",
    title: "Image super resolution",
    category: "Computer vision",
    image: "detail.svg",
    tools: "SRCNN,PSNR,SSIM",
    summary:
      "I compared approaches to restoring detail in low-resolution images.",
    problem: "How much detail can be restored in a low-resolution image?",
    flow: [
      "Low-resolution image",
      "SRCNN reconstruction",
      "PSNR + SSIM checks",
    ],
    method: "I compared SRCNN with VDSR, SRGAN and RCAN using PSNR and SSIM.",
  },
  {
    id: "news",
    accent: "#b2994c",
    title: "AI News Summarizer",
    category: "Language processing",
    image: "9.webp",
    tools: "Python,Django,BeautifulSoup,NLTK",
    summary: "I built a scraper and summarizer for a team news application.",
    problem: "How can readers get the gist of a news article quickly?",
    flow: ["Article extraction", "NLTK summarisation", "Django cache"],
    method:
      "BeautifulSoup extracts article text. An NLTK baseline produces summaries and Django serves cached results.",
    role: "I worked on extraction, summarisation and caching.",
    repo: git + "Sudheesh-07/Newletter_Summerizer",
  },
  {
    id: "react",
    accent: "#42a8c9",
    title: "First React portfolio",
    category: "Front end",
    image: "4.webp",
    tools: "React",
    summary: "I built my first personal portfolio in React.",
    problem: "How can a visitor explore my work online?",
    flow: ["Profile + projects", "React interface", "Published website"],
    method:
      "React components present my background and project work in a browser.",
    live: "https://react-portfolio-seven-olive.vercel.app/",
  },
];
