const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });
process.env.NODE_ENV = 'test';
process.env.PORT = '5055';

const { app, startServer } = require('./index');
const { connectDB } = require('./config/db');
const mongoose = require('mongoose');

let serverInstance;
let baseUrl = 'http://127.0.0.1:5055/api';
let userAToken = '';
let userBToken = '';
let userAResumeId = '';
let userAInterviewId = '';
let userAReportId = '';

const runTests = async () => {
  console.log('\n=============================================================');
  console.log('🧪 STARTING COMPREHENSIVE END-TO-END TEST SUITE');
  console.log('=============================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  };

  try {
    // Start DB and Server
    await connectDB();
    serverInstance = app.listen(5055, '127.0.0.1');
    console.log('Test server listening on 127.0.0.1:5055');

    // TEST 1: Health check
    console.log('\n--- 1. API Health Check ---');
    const healthRes = await fetch(`${baseUrl}/health`).then(r => r.json());
    assert(healthRes.status === 'online', 'Health check returns online');
    assert(healthRes.database?.isConnected === true, 'Database is connected');

    // TEST 2: User Registration
    console.log('\n--- 2. Authentication: User Registration ---');
    const uniqueEmail = `test.user.${Date.now()}@example.com`;
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Chen',
        email: uniqueEmail,
        password: 'Password123!',
        targetRole: 'Full Stack Developer'
      })
    });
    const regData = await regRes.json();
    assert(regRes.status === 201 && regData.success === true, 'User A registered successfully');
    assert(typeof regData.token === 'string', 'JWT token issued on registration');
    assert(regData.user.name === 'Alex Chen', 'User profile returned in response');
    userAToken = regData.token;

    // TEST 3: Duplicate Registration Rejection
    console.log('\n--- 3. Authentication: Duplicate Email Handling ---');
    const dupRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Chen Duplicate',
        email: uniqueEmail,
        password: 'Password123!'
      })
    });
    const dupData = await dupRes.json();
    assert(dupRes.status === 400 && dupData.success === false, 'Duplicate email rejected with status 400');

    // TEST 4: User Login
    console.log('\n--- 4. Authentication: User Login & Token Verification ---');
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: uniqueEmail,
        password: 'Password123!'
      })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.success === true, 'Login with valid credentials succeeded');
    assert(typeof loginData.token === 'string', 'Login returns valid JWT token');

    // TEST 5: Protected Route Access & /auth/me
    console.log('\n--- 5. Authentication: Protected Route /auth/me ---');
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const meData = await meRes.json();
    assert(meRes.status === 200 && meData.user.email === uniqueEmail, 'Protected /auth/me returns authenticated user');

    const unauthorizedRes = await fetch(`${baseUrl}/auth/me`);
    assert(unauthorizedRes.status === 401, 'Request without token correctly rejected with 401');

    // TEST 6: Resume Upload & PDF Parsing
    console.log('\n--- 6. Resume Upload & PDF Text Extraction ---');
    const samplePdfPath = path.join(__dirname, 'uploads', 'sample-resume.pdf');
    assert(fs.existsSync(samplePdfPath), 'Sample resume PDF exists on disk');

    const fileBuffer = fs.readFileSync(samplePdfPath);
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    formData.append('resume', blob, 'sample-resume.pdf');

    const uploadRes = await fetch(`${baseUrl}/resumes/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${userAToken}` },
      body: formData
    });
    const uploadData = await uploadRes.json();
    assert(uploadRes.status === 201 && uploadData.success === true, 'PDF resume uploaded and processed successfully');
    assert(uploadData.resume?.extractedText?.includes('Alex Chen'), 'PDF text extraction contains candidate name');
    assert(uploadData.resume?.extractedText?.includes('React'), 'PDF text extraction contains React technology');
    assert(uploadData.resume?.extractedText?.includes('MongoDB'), 'PDF text extraction contains MongoDB technology');
    assert(uploadData.resume?._id != null, 'Resume record saved to MongoDB with ObjectId');
    userAResumeId = uploadData.resume._id;

    // TEST 7: Get Resumes List
    console.log('\n--- 7. Resume Listing & Retrieval ---');
    const resumesRes = await fetch(`${baseUrl}/resumes`, {
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const resumesData = await resumesRes.json();
    assert(resumesRes.status === 200 && resumesData.count >= 1, 'Get resumes list returns stored resume');
    assert(resumesData.resumes[0]._id === userAResumeId, 'Resume ID matches uploaded resume');

    // TEST 8: Invalid File Upload Rejection
    console.log('\n--- 8. Security: Invalid File Upload Rejection ---');
    const invalidForm = new FormData();
    const textBlob = new Blob(['Not a PDF file text content'], { type: 'text/plain' });
    invalidForm.append('resume', textBlob, 'notes.txt');

    const invalidUploadRes = await fetch(`${baseUrl}/resumes/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${userAToken}` },
      body: invalidForm
    });
    assert(invalidUploadRes.status === 400, 'Non-PDF file rejected with 400 error');

    // TEST 9: Start AI Interview
    console.log('\n--- 9. AI Interview: Initialization & First Question Generation ---');
    const startRes = await fetch(`${baseUrl}/interviews/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userAToken}`
      },
      body: JSON.stringify({
        resumeId: userAResumeId,
        interviewType: 'Resume-Based Interview',
        difficulty: 'Intermediate',
        durationMinutes: 15,
        targetQuestionCount: 3
      })
    });
    const startData = await startRes.json();
    assert(startRes.status === 201 && startData.success === true, 'Interview session created in MongoDB');
    assert(startData.interview?.status === 'in-progress', 'Interview status is in-progress');
    assert(startData.currentQuestion?.questionNumber === 1, 'Question 1 generated');
    assert(typeof startData.currentQuestion?.questionText === 'string' && startData.currentQuestion.questionText.length > 10, 'Question text is substantive and valid');
    userAInterviewId = startData.interview._id;

    // TEST 10: Submit Answer & Evaluation
    console.log('\n--- 10. AI Answer Submission & Evaluation ---');
    const answerRes = await fetch(`${baseUrl}/interviews/${userAInterviewId}/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userAToken}`
      },
      body: JSON.stringify({
        questionNumber: 1,
        userAnswer: 'In my e-commerce project with Node.js and MongoDB, I implemented Redis caching to cache product catalogs and used compound indexes on category and price to reduce query response times. We used JWT tokens stored in HTTP-only cookies for authentication, and Express middleware for request authorization.',
        isSkipped: false
      })
    });
    const answerData = await answerRes.json();
    assert(answerRes.status === 200 && answerData.success === true, 'Answer submitted successfully');
    assert(answerData.evaluation != null, 'AI evaluation returned for submitted answer');
    assert(typeof answerData.evaluation.overallScore === 'number', 'Overall score metric evaluated (0-10)');
    assert(Array.isArray(answerData.evaluation.correctConcepts), 'Correct concepts array returned');
    assert(answerData.isCompleted === false, 'Interview recognized as ongoing (target: 3 questions)');

    // TEST 11: Request Next Dynamic Question
    console.log('\n--- 11. AI Question Progression ---');
    const nextQRes = await fetch(`${baseUrl}/interviews/${userAInterviewId}/next-question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userAToken}`
      }
    });
    const nextQData = await nextQRes.json();
    assert(nextQRes.status === 200 && nextQData.question != null, 'Next question generated dynamically');
    assert(nextQData.question.questionNumber === 2, 'Question number progressed to 2');

    // TEST 12: End Interview & Generate Comprehensive Report
    console.log('\n--- 12. Interview Conclusion & Comprehensive Report Generation ---');
    const endRes = await fetch(`${baseUrl}/interviews/${userAInterviewId}/end`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userAToken}`
      }
    });
    const endData = await endRes.json();
    assert(endRes.status === 200 && endData.success === true, 'Interview concluded successfully');
    assert(endData.interview?.status === 'completed', 'Interview marked as completed in database');
    assert(endData.reportId != null, 'Final InterviewReport document ID returned');
    userAReportId = endData.reportId;

    // TEST 13: Fetch Final Report & Validate Schema
    console.log('\n--- 13. Report Retrieval & Diagnostic Data Verification ---');
    const reportRes = await fetch(`${baseUrl}/reports/${userAInterviewId}`, {
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const reportData = await reportRes.json();
    assert(reportRes.status === 200 && reportData.success === true, 'Report fetched successfully');
    assert(typeof reportData.report.overallScore === 'number' && reportData.report.overallScore >= 0 && reportData.report.overallScore <= 100, 'Report overall score is within valid 0-100 range');
    assert(['Excellent', 'Strong', 'Good', 'Average', 'Needs Improvement'].includes(reportData.report.performanceVerdict), 'Report verdict is a recognized hiring committee standard');
    assert(Array.isArray(reportData.report.strengths) && reportData.report.strengths.length > 0, 'Report contains candidate strengths');
    assert(Array.isArray(reportData.report.weaknesses) && reportData.report.weaknesses.length > 0, 'Report contains candidate weaknesses');
    assert(reportData.report.scoreBreakdown?.technicalScore != null, 'Report contains technical score breakdown');
    assert(reportData.report.personalizedFeedback?.howToAnswerMoreClearly != null, 'Report contains clear communication advice');
    assert(Array.isArray(reportData.report.preparationRoadmap) && reportData.report.preparationRoadmap.length === 7, 'Report includes a personalized 7-Day preparation roadmap');

    // TEST 14: Dashboard Statistics
    console.log('\n--- 14. Dashboard Live Statistics Calculation ---');
    const statsRes = await fetch(`${baseUrl}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const statsData = await statsRes.json();
    assert(statsRes.status === 200 && statsData.success === true, 'Dashboard stats API returns 200');
    assert(statsData.stats.totalInterviews >= 1, 'Total interviews reflects real database records');
    assert(statsData.stats.completedInterviews >= 1, 'Completed interviews accurately counted');
    assert(statsData.stats.totalResumes >= 1, 'Total resumes accurately counted');
    assert(statsData.stats.recentInterviews?.length > 0, 'Recent interviews list populated from MongoDB');

    // TEST 15: Dashboard Analytics
    console.log('\n--- 15. Dashboard Analytics for Recharts ---');
    const analyticsRes = await fetch(`${baseUrl}/dashboard/analytics`, {
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const analyticsData = await analyticsRes.json();
    assert(analyticsRes.status === 200 && analyticsData.success === true, 'Analytics API returns 200');
    assert(Array.isArray(analyticsData.analytics.progressionData), 'Progression data formatted for charts');
    assert(Array.isArray(analyticsData.analytics.competencyData), 'Competency radar/bar data formatted');

    // TEST 16: User Privacy & Isolation
    console.log('\n--- 16. Security: Cross-User Data Isolation ---');
    const userBEmail = `test.user.b.${Date.now()}@example.com`;
    const regBRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'User B',
        email: userBEmail,
        password: 'Password456!'
      })
    });
    const regBData = await regBRes.json();
    userBToken = regBData.token;

    // User B attempts to access User A's resume
    const userBAccessResume = await fetch(`${baseUrl}/resumes/${userAResumeId}`, {
      headers: { 'Authorization': `Bearer ${userBToken}` }
    });
    assert(userBAccessResume.status === 404, 'User B cannot access User A resume (blocked with 404)');

    // User B attempts to access User A's report
    const userBAccessReport = await fetch(`${baseUrl}/reports/${userAInterviewId}`, {
      headers: { 'Authorization': `Bearer ${userBToken}` }
    });
    assert(userBAccessReport.status === 404, 'User B cannot access User A interview report (blocked with 404)');

    // TEST 17: Interview & Resume Deletion
    console.log('\n--- 17. Cleanup & Deletion Verification ---');
    const delIntRes = await fetch(`${baseUrl}/interviews/${userAInterviewId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const delIntData = await delIntRes.json();
    assert(delIntRes.status === 200 && delIntData.success === true, 'Interview session deleted successfully');

    const delResRes = await fetch(`${baseUrl}/resumes/${userAResumeId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${userAToken}` }
    });
    const delResData = await delResRes.json();
    assert(delResRes.status === 200 && delResData.success === true, 'Resume document deleted successfully');

    console.log('\n=============================================================');
    console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('=============================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test suite execution error:', err);
    process.exit(1);
  } finally {
    if (serverInstance) {
      serverInstance.close();
    }
    if (mongoose.connection) {
      await mongoose.disconnect();
    }
    process.exit(failed > 0 ? 1 : 0);
  }
};

runTests();
