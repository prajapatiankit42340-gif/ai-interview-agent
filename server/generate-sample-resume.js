const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateSampleResume = () => {
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const outputPath = path.join(uploadsDir, 'sample-resume.pdf');
  const doc = new PDFDocument({ margin: 50 });
  const writeStream = fs.createWriteStream(outputPath);

  doc.pipe(writeStream);

  // Header
  doc.fontSize(22).font('Helvetica-Bold').text('Alex Chen', { align: 'center' });
  doc.fontSize(10).font('Helvetica').text('alex.chen.dev@example.com | +1 (555) 234-5678 | San Francisco, CA | github.com/alexchen', { align: 'center' });
  doc.moveDown(1);

  // Professional Summary
  doc.fontSize(14).font('Helvetica-Bold').text('Professional Summary');
  doc.rect(50, doc.y, 512, 1).fill('#4F46E5');
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').fillColor('#000000').text(
    'Senior Full Stack Software Engineer with 4+ years of hands-on experience designing and scaling distributed web applications. Expertise in React, Node.js, Express, MongoDB, and cloud infrastructure. Passionate about query optimization, state management architectures, and building resilient APIs.'
  );
  doc.moveDown(1);

  // Technical Skills
  doc.fontSize(14).font('Helvetica-Bold').text('Technical Competencies');
  doc.rect(50, doc.y, 512, 1).fill('#4F46E5');
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').fillColor('#000000');
  doc.text('• Programming Languages: JavaScript (ES6+), TypeScript, Python, SQL, HTML5, CSS3');
  doc.text('• Frontend Frameworks: React.js, Next.js, Redux Toolkit, Tailwind CSS, Vite');
  doc.text('• Backend & APIs: Node.js, Express.js, RESTful APIs, WebSockets, GraphQL');
  doc.text('• Databases & Caching: MongoDB, Mongoose, PostgreSQL, Redis');
  doc.text('• DevOps & Tools: Docker, AWS (S3, EC2), Git, Jest, GitHub Actions, CI/CD');
  doc.moveDown(1);

  // Experience
  doc.fontSize(14).font('Helvetica-Bold').text('Work Experience');
  doc.rect(50, doc.y, 512, 1).fill('#4F46E5');
  doc.moveDown(0.5);
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000').text('Senior Full Stack Engineer — TechCorp Solutions (2022 – Present)');
  doc.fontSize(10).font('Helvetica');
  doc.text('• Architected high-throughput microservices handling 50k+ daily transactions with Node.js and Express.');
  doc.text('• Optimized MongoDB queries and compound indexes, cutting p95 response latencies by 42%.');
  doc.text('• Led frontend state migration to React hooks and Redux Toolkit, improving First Contentful Paint by 35%.');
  doc.moveDown(0.5);

  doc.fontSize(11).font('Helvetica-Bold').text('Software Engineer — CloudScale Systems (2020 – 2022)');
  doc.fontSize(10).font('Helvetica');
  doc.text('• Built secure JWT authentication and role-based access control (RBAC) middleware across 14 services.');
  doc.text('• Developed responsive analytics dashboards using React, Recharts, and Tailwind CSS.');
  doc.moveDown(1);

  // Projects
  doc.fontSize(14).font('Helvetica-Bold').text('Key Featured Projects');
  doc.rect(50, doc.y, 512, 1).fill('#4F46E5');
  doc.moveDown(0.5);
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000').text('E-Commerce Platform with Real-time Inventory');
  doc.fontSize(10).font('Helvetica');
  doc.text('Technologies: React, Node.js, Express, MongoDB, Redis, Stripe API, Docker');
  doc.text('• Implemented distributed inventory locks using Redis to prevent race conditions during flash sales.');
  doc.text('• Designed modular REST APIs and automated schema validation using Mongoose and Joi.');
  doc.moveDown(0.5);

  doc.fontSize(11).font('Helvetica-Bold').text('Collaborative Real-Time Workspace');
  doc.fontSize(10).font('Helvetica');
  doc.text('Technologies: React, WebSockets, Node.js, Tailwind CSS');
  doc.text('• Created a multiplayer interactive workspace enabling real-time document synchronization with sub-50ms latency.');
  doc.moveDown(1);

  // Education & Certifications
  doc.fontSize(14).font('Helvetica-Bold').text('Education & Certifications');
  doc.rect(50, doc.y, 512, 1).fill('#4F46E5');
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').fillColor('#000000');
  doc.text('• Bachelor of Science in Computer Science — State University (Graduated 2020, GPA 3.8/4.0)');
  doc.text('• AWS Certified Solutions Architect – Associate (2023)');

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Sample resume created successfully at: ${outputPath}`);
  });
};

generateSampleResume();
