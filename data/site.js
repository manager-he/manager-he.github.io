/* =====================================================================
   SITE CONTENT — this is the only file you need to edit.
   ---------------------------------------------------------------------
   • Fields marked (html) accept inline HTML such as <a>, <em>, <strong>.
     All other fields are plain text.
   • `home` is the landing page: your intro, bio and 1–2 highlighted
     projects. It is designed to fit on one screen.
   • Each entry in `pages` becomes its own page (a tab in the top bar)
     at  yoursite/#/<id>. Pages scroll, so lists can grow freely.
     Reorder, remove or duplicate them. Available `type`s:
       education · projects · timeline · list · contact · about
   • Each project gets its own page at  yoursite/#/projects/<slug>
   ===================================================================== */

window.SITE = {
  meta: {
    title: "Jinyang (Gene) He — Portfolio",
    description: "Student, engineer and builder. Education and selected projects.",
    accent: "#e0482b",           // one accent color drives the whole theme
    updated: "2026-11",          // shown in the footer
  },

  profile: {
    name: "Jinyang (Gene) He",   // last word is set in accent; a (nickname) is shown softer and used for initials
    role: "M.S. Information Technology & Strategy",
    affiliation: "Carnegie Mellon University",
    location: "Pittsburgh, PA",
    timezone: "America/New_York", // drives the live local-time clock (or remove)
    tagline: "I study <em>how systems learn</em> and build tools that make them easier to reason about.", // (html)
    status: [                    // rotates under the tagline
      "Currently — researching llms application on software update",
      "Currently — building small agentic production apps",
      // "Currently — TA for Introduction to Machine Learning",
      "Open to — summer 2027 research internships",
    ],
    photo: "assets/img/portrait.png", // cut-out (transparent PNG) works best — null shows a monogram
    resume: "assets/Resume.pdf",                // e.g. "assets/cv.pdf"
    email: "genehe@cmu.edu",
    links: [
      { label: "GitHub",   url: "https://github.com/manager-he" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/jy-he/" },
      // { label: "Scholar",  url: "https://scholar.google.com/" },
    ],
    interests: [                 // scrolling ticker under the hero (optional)
      "Machine Learning", "Deep Learning", "Web application", 
      "LLMs", "Design Pattern",
      "Computer Vision", "Data Visualization", "Information Security",
    ],
  },

  home: {
    // (html) short bio shown on the home page
    body: `
        <p>I'm a graduate student in carnegie mellon university focusing on ml-based application systems. I like exploring new tools and taking ideas into my small application. 
        <p>Before grad school I earned my bachelor's degree in computer science and spent a summer as ml intern. Outside of work: movies, running and cooking.</p>`,                             // (html)
    facts: [
      { k: "Focus",     v: "ML Systems · Efficient Inference" },
      { k: "Languages", v: "Python, C++, TypeScript, Rust" },
      { k: "Tools",     v: "PyTorch, CUDA, Docker, React" },
      { k: "Spoken",    v: "English, Mandarin" },
    ],
    // slugs of 1–2 projects to feature on the home page
    // (if omitted, projects with `featured: true` are used)
    highlights: ["movie-recommender", "srl"],
  },

  pages: [
    {
      id: "education",
      type: "education",
      title: "Education",
      items: [
        {
          school: "Carnegie Mellon University",
          url: "https://www.cmu.edu/",
          degree: "Master",
          field: "Information Technology and Strategy",
          start: "2026",
          end: null,               // null → "Now"
          location: "Pittsburgh, PA",
          gpa: "pending",
          advisor: "Prof. Mark Gardner",
          summary: "Studying in ML, NLP and application systems.", // (html)
          highlights: [
            // "Graduate Teaching Assistant — Intro to Machine Learning",
            // "Departmental Fellowship",
          ],
          courses: [
            { code: "10-601", name: "Introduction to Machine Learning" },
            { code: "11-611", name: "Natural Language Processing" },
            { code: "17-645", name: "Machine Learning in Production" },
            // { code: "15-745", name: "Optimizing Compilers" },
          ],
        },
        {
          school: "Tongji University",
          url: "https://en.tongji.edu.cn",
          degree: "Bachelor of Science",
          field: "Computer Science and Technology",
          start: "2022",
          end: "2026",
          location: "Shanghai, CN",
          gpa: "4.74 / 5.0",
          summary: "Build computer science foundations and research skills. ",
          highlights: [
            "Dean's List — all semesters",
            "Second Prize in National Mathematics Competition",
            "Think Award Prize in VEX Robotics World Championship",
          ],
          courses: [
            "Algorithms", "Operating Systems", "Linear Algebra",
            "Probability", "Computer Systems", "Databases",
          ],
        },
      ],
    },

    {
      id: "projects",
      type: "projects",
      title: "Projects",
      items: [
        {
          slug: "movie-recommender",
          title: "Movie Rec Service",
          year: "2026",
          status: "Course project",
          role: "ML model and MLOps owner, team of 5",
          featured: true,          // featured cards are larger
          summary: "A movie recommendation service that handled about 5 million simulated requests a week. I built the model and the pipeline that retrains, checks and deploys it with zero downtime.",
          tags: ["MLOps", "ML Systems", "Recommender Systems"],
          stack: ["Python", "PyTorch", "MLflow", "Kafka", "Docker", "nginx", "Flask", "Grafana"],
          image: "https://raw.githubusercontent.com/manager-he/movie-recommender-mlops/main/img/ui_recommendations.png",
          // "cover <position>" fills the card and crops the rest; the position is the part to keep:
          // "center" (default), "left top", "right", "bottom", "30% 0%"… Omit imageFit to show the whole image on white.
          imageFit: "cover left top",
          description: `
            <p>For CMU's Machine Learning in Production course, my team of five built and
            ran a recommendation service for a simulated movie streaming platform. Each
            request had to return up to 20 movies in under 600 ms, and the service had to
            stay up while we kept updating the model behind it. I owned the model, its path
            to production and the security analysis.</p>
            <h4>What I did</h4>
            <ul>
              <li><strong>Model:</strong> Built a Wide &amp; Deep recommender in PyTorch. It narrows the catalog to 80 candidates for each user and ranks only those, which kept average inference around 10 ms.</li>
              <li><strong>Retraining:</strong> Built a service that retrains the model every 18 hours on about a day of fresh Kafka events, runs it through a quality gate and registers it in MLflow.</li>
              <li><strong>Deployment:</strong> Wrote the blue/green deploy script. It starts the new model next to the live one, switches traffic once the new one is healthy and rolls back if a step fails.</li>
              <li><strong>Security:</strong> Found 25 fake accounts that were skewing our training data by rating movies they hadn't watched, and added a filter that now runs on every retrain.</li>
            </ul>
            <h4>Results</h4>
            <ul>
              <li>The pipeline produced 49 model versions. It promoted 39 automatically and blocked 5 that failed the quality gate.</li>
              <li>Across 76 automated deploys, all 6,515 probe requests sent during the switches succeeded.</li>
              <li>One other deploy failed because the new model needed too much memory. It rolled back automatically without a failed request.</li>
            </ul>
            <h4>What I learned</h4>
            <p>Offline accuracy was the wrong test for deploying a model. Users mostly watched
            what the live model recommended, so our logged data favored that model: it had a
            hit rate@10 of 0.63, while a fresh retrain reached only 0.38. I redesigned the gate
            to ask whether a model is safe to serve, with checks on catalog coverage, list
            diversity, data freshness and latency.</p>`, // (html)
          links: [
            { label: "Code", url: "https://github.com/manager-he/movie-recommender-mlops" },
            { label: "Video", url: "https://docs.google.com/videos/d/1I0E_1Z__f2ZHlIIa6pSiVB9q_r5S1N9DieMIKauYgj4/play?usp=sharing"},
            { label: "Slide", url: "https://github.com/manager-he/movie-recommender-mlops/blob/main/docs/Up_Not_Equal_Right.pdf"}
          ],
        },
        {
          slug: "srl",
          title: "LLM Semantic Role Labeling on Universal PropBank",
          year: "2026",
          status: "Course project",
          role: "Solo",
          image: "https://raw.githubusercontent.com/manager-he/llm-srl-propbank/main/results/overall_f1.png",
          summary: "Pipeline to evaluate LLM(gpt-5-nano) performance on semantic role labeling task. Tracks experiments using Phoenix and analyzes model behavior using targeted metrics.",
          tags: ["LLM", "SRL", "NLP"],
          stack: ["LLMOps", "Phoenix", "OpenAI"],
          description: `<p>I built a pipeline to test how well a LLM can do semantic role labeling, a classic NLP task that identifies who did what to whom in a sentence. I compared four prompting strategies and tracked every experiment to see what actually improves accuracy. I designed targeted metrics to explain the model's behavior and guide prompt improvements. Giving the model the verb's propbank annotation with few-shot learning worked best and cut labeling errors by more than half.</p>`,
          links: [{ label: "Code", url: "https://github.com/manager-he/llm-srl-propbank" }],
        },
        {
          slug: "rustdb",
          title: "rustdb",
          year: "2024",
          status: "Course project",
          summary: "A teaching-oriented relational database in Rust with a B+ tree index, WAL recovery and a SQL subset.",
          tags: ["Systems"],
          stack: ["Rust"],
          description: `<p>Implements buffer pool management, B+ tree indexes,
            two-phase locking and ARIES-style recovery.</p>`,
          links: [{ label: "Code", url: "https://github.com/" }],
        },
        {
          slug: "sketch2ui",
          title: "Sketch2UI",
          year: "2024",
          status: "Hackathon · 1st place",
          summary: "Turns a whiteboard photo into a working React component in under ten seconds.",
          tags: ["ML", "Web"],
          stack: ["Python", "PyTorch", "React"],
          description: `<p>48-hour hackathon project. Fine-tuned a vision model on
            synthetic sketches and generated code from a component grammar.</p>`,
          links: [{ label: "Devpost", url: "#" }],
        },
        {
          slug: "lumen",
          title: "Lumen",
          year: "2023",
          status: "Research",
          summary: "Real-time path tracer with ReSTIR-based direct lighting, written from scratch for a graphics seminar.",
          tags: ["Graphics", "Research"],
          stack: ["C++", "Vulkan"],
          links: [{ label: "Code", url: "https://github.com/" }],
        },
      ],
    },

    // A generic timeline — use it for Experience, Research, Teaching…
    {
      id: "experience",
      type: "timeline",
      title: "Experience",
      items: [
        {
          title: "Research Assistant",
          org: "Example Systems Lab",
          start: "2025", end: null,
          body: "Efficient inference for small language models.", // (html)
          tags: ["PyTorch", "CUDA"],
        },
        {
          title: "Software Engineering Intern",
          org: "Some Company",
          start: "Summer 2024", end: "Summer 2024",
          body: "Built a streaming data-quality service processing 5B events/day.",
          tags: ["Go", "Kafka"],
        },
      ],
    },

    // A generic list — use it for Publications, Awards, Talks…
    {
      id: "honors",
      type: "list",
      title: "Honors & Papers",
      items: [
        { year: "2026", title: "TinyServe: Fast Small-Model Inference on One GPU", meta: "<strong>Jinyang He</strong>, A. Coauthor — Workshop @ Conference", url: "#" },
        { year: "2025", title: "Departmental Graduate Fellowship", meta: "Example University" },
        { year: "2024", title: "1st Place, Campus Hackathon", meta: "Sketch2UI — 200+ participants" },
      ],
    },

    {
      id: "contact",
      type: "contact",
      title: "Contact",
      body: "I'm always happy to talk about research, projects or opportunities. The fastest way to reach me is email.", // (html)
    },
  ],
};
