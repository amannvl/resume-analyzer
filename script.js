// AI Resume Analyzer - Main JavaScript File

// Global variables
let resumeText = '';
let jobDescriptionText = '';
let analysisResults = null;
let analysisMode = 'jd'; // 'jd' for job description, 'standalone' for resume-only

// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// DOM Elements
const resumeDropZone = document.getElementById('resumeDropZone');
const resumeFile = document.getElementById('resumeFile');
const resumePreview = document.getElementById('resumePreview');
const resumeFileName = document.getElementById('resumeFileName');
const resumeTextElement = document.getElementById('resumeText');
const jobDescription = document.getElementById('jobDescription');
const jdFile = document.getElementById('jdFile');
const uploadJD = document.getElementById('uploadJD');
const charCount = document.getElementById('charCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const loadingSection = document.getElementById('loadingSection');
const resultsSection = document.getElementById('resultsSection');
const uploadSection = document.getElementById('uploadSection');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const toastIcon = document.getElementById('toastIcon');

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    createParticles();
});

function initializeEventListeners() {
    // Resume upload
    resumeDropZone.addEventListener('click', () => resumeFile.click());
    resumeDropZone.addEventListener('dragover', handleDragOver);
    resumeDropZone.addEventListener('dragleave', handleDragLeave);
    resumeDropZone.addEventListener('drop', handleResumeDrop);
    resumeFile.addEventListener('change', handleResumeFileSelect);

    // JD upload
    uploadJD.addEventListener('click', () => jdFile.click());
    jdFile.addEventListener('change', handleJDFileSelect);
    
    // Clear JD button
    document.getElementById('clearJD').addEventListener('click', clearJobDescription);

    // Job description textarea
    jobDescription.addEventListener('input', function() {
        console.log('Job description textarea input event triggered');
        updateCharCount();
        checkAnalyzeButton();
    });
    
    // Also trigger check on paste
    jobDescription.addEventListener('paste', function() {
        console.log('Job description paste event triggered');
        setTimeout(() => {
            updateCharCount();
            checkAnalyzeButton();
        }, 100);
    });

    // Analyze button
    analyzeBtn.addEventListener('click', analyzeResume);

    // Standalone analysis button
    document.getElementById('standaloneAnalyzeBtn').addEventListener('click', analyzeResumeStandalone);

    // Action buttons
    document.getElementById('downloadReport').addEventListener('click', downloadReport);
    document.getElementById('shareResults').addEventListener('click', shareResults);
    document.getElementById('analyzeAnother').addEventListener('click', resetAnalysis);
}

// File handling functions
function handleDragOver(e) {
    e.preventDefault();
    resumeDropZone.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    resumeDropZone.classList.remove('dragover');
}

function handleResumeDrop(e) {
    e.preventDefault();
    resumeDropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processResumeFile(files[0]);
    }
}

function handleResumeFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processResumeFile(file);
    }
}

async function processResumeFile(file) {
    // Validate file
    if (!validateFile(file)) {
        return;
    }

    showToast('Processing resume...', 'info');
    
    try {
        const text = await extractTextFromFile(file);
        resumeText = text; // Set the global variable
        
        console.log('Resume processing completed:', {
            fileName: file.name,
            textLength: text.length,
            textPreview: text.substring(0, 200),
            resumeTextVariableSet: resumeText.length > 0
        });
        
        // Show preview
        resumeFileName.textContent = file.name;
        resumeTextElement.textContent = text.substring(0, 500) + (text.length > 500 ? '...' : '');
        resumePreview.classList.remove('hidden');
        
        showToast('Resume uploaded successfully!', 'success');
        checkAnalyzeButton(); // Check button state after setting resumeText
        
    } catch (error) {
        console.error('Error processing file:', error);
        showToast('Error processing file. Please try again.', 'error');
    }
}

function validateFile(file) {
    // Expanded file types with more MIME type variations
    const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'text/plain',
        'text/html',
        'application/octet-stream' // Sometimes files are detected as this
    ];
    
    const validExtensions = ['.pdf', '.docx', '.doc', '.txt', '.html', '.htm'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    console.log('Validating file:', {
        name: file.name,
        type: file.type,
        size: file.size,
        validTypes: validTypes,
        validExtensions: validExtensions
    });

    // Check by MIME type
    if (!validTypes.includes(file.type)) {
        // If MIME type doesn't match, check by extension
        const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!validExtensions.includes(fileExtension)) {
            console.log('Invalid file type:', file.type, 'and extension:', fileExtension);
            showToast('Invalid file type. Please upload PDF, DOCX, DOC, or TXT files only.', 'error');
            return false;
        } else {
            console.log('File type detected by extension:', fileExtension);
        }
    }

    if (file.size > maxSize) {
        console.log('File too large:', file.size);
        showToast('File size exceeds 5MB limit.', 'error');
        return false;
    }

    if (file.size === 0) {
        console.log('File is empty');
        showToast('File is empty. Please select a file with content.', 'error');
        return false;
    }

    console.log('File validation passed');
    return true;
}

async function extractTextFromFile(file) {
    const fileType = file.type;
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    console.log('Extracting text from file:', {
        name: file.name,
        type: fileType,
        extension: fileExtension
    });
    
    try {
        let text;
        
        // Try to detect file type by extension if MIME type is generic
        if (fileType === 'application/octet-stream' || !fileType) {
            console.log('Using extension-based detection for:', fileExtension);
            if (fileExtension === '.pdf') {
                text = await extractFromPDF(file);
            } else if (fileExtension === '.docx') {
                text = await extractFromDOCX(file);
            } else if (fileExtension === '.doc') {
                text = await extractFromDOCX(file); // Try DOCX extraction for .doc files
            } else if (fileExtension === '.txt' || fileExtension === '.html' || fileExtension === '.htm') {
                text = await extractFromTXT(file);
            } else {
                throw new Error(`Unsupported file type: ${fileExtension}`);
            }
        } else {
            // Use MIME type detection
            if (fileType === 'application/pdf') {
                text = await extractFromPDF(file);
            } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileType === 'application/msword') {
                text = await extractFromDOCX(file);
            } else if (fileType === 'text/plain' || fileType === 'text/html') {
                text = await extractFromTXT(file);
            } else {
                throw new Error(`Unsupported file type: ${fileType}`);
            }
        }
        
        console.log('Text extraction successful, length:', text.length);
        console.log('Text preview:', text.substring(0, 200));
        return text;
    } catch (error) {
        console.error('Text extraction error:', error);
        throw error;
    }
}

async function extractFromPDF(file) {
    try {
        console.log('Starting PDF extraction for:', file.name);
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        let fullText = '';

        console.log('PDF loaded, pages:', pdf.numPages);

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
            
            // Debug each page
            if (pageText.trim().length === 0) {
                console.warn(`Page ${i} has no extractable text - might be an image`);
            } else {
                console.log(`Page ${i} extracted ${pageText.length} characters`);
            }
        }

        console.log('PDF extraction completed, text length:', fullText.length);
        
        // Check if PDF might be scanned
        if (fullText.trim().length === 0) {
            console.warn('PDF appears to be scanned or contains no extractable text');
            throw new Error('This PDF appears to be scanned or contains no extractable text. Please use a text-based PDF or convert the scanned PDF to text.');
        }
        
        return fullText;
    } catch (error) {
        console.error('PDF extraction error:', error);
        throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
}

async function extractFromDOCX(file) {
    try {
        console.log('Starting DOCX extraction for:', file.name);
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        
        console.log('DOCX extraction completed, text length:', result.value.length);
        console.log('Mammoth result messages:', result.messages);
        
        // Check for extraction warnings
        if (result.messages && result.messages.length > 0) {
            console.warn('DOCX extraction warnings:', result.messages);
        }
        
        // Check if content was extracted
        if (!result.value || result.value.trim().length === 0) {
            console.warn('DOCX extraction returned empty content');
            throw new Error('No text could be extracted from this DOCX file. The file may be corrupted or empty.');
        }
        
        return result.value;
    } catch (error) {
        console.error('DOCX extraction error:', error);
        throw new Error(`Failed to extract text from DOCX: ${error.message}`);
    }
}

async function extractFromTXT(file) {
    try {
        console.log('Starting TXT extraction for:', file.name);
        const text = await file.text();
        console.log('TXT extraction completed, text length:', text.length);
        
        // If text is empty, try reading as binary and decode
        if (!text || text.trim().length === 0) {
            console.log('TXT extraction returned empty, trying fallback method');
            try {
                const arrayBuffer = await file.arrayBuffer();
                const decoder = new TextDecoder('utf-8', { fatal: false });
                const fallbackText = decoder.decode(arrayBuffer);
                console.log('Fallback extraction length:', fallbackText.length);
                return fallbackText;
            } catch (fallbackError) {
                console.error('Fallback extraction failed:', fallbackError);
                return text; // Return original empty text
            }
        }
        
        return text;
    } catch (error) {
        console.error('TXT extraction error:', error);
        throw new Error(`Failed to extract text from TXT: ${error.message}`);
    }
}

function handleJDFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processJDFile(file);
    }
}

function clearJobDescription() {
    jobDescription.value = '';
    updateCharCount();
    checkAnalyzeButton();
    showToast('Job description cleared', 'info');
}

async function processJDFile(file) {
    console.log('Processing JD file:', file.name);
    console.log('File details:', {
        name: file.name,
        type: file.type,
        size: file.size,
        lastModified: file.lastModified
    });
    
    // Show processing status
    const statusDiv = document.getElementById('jdUploadStatus');
    const statusText = document.getElementById('jdStatusText');
    statusDiv.classList.remove('hidden');
    statusText.textContent = 'Processing file...';
    
    if (!validateFile(file)) {
        console.log('JD file validation failed');
        statusDiv.classList.add('hidden');
        return;
    }

    try {
        statusText.textContent = 'Extracting text...';
        const text = await extractTextFromFile(file);
        
        console.log('JD text extracted, length:', text.length);
        console.log('First 200 characters:', text.substring(0, 200));
        
        if (!text || text.trim().length === 0) {
            console.error('Empty text extracted from file');
            console.log('Raw text:', JSON.stringify(text));
            statusDiv.classList.add('hidden');
            showToast('No text found in the job description file. The file may be corrupted, scanned, or empty. Try copying and pasting the text directly.', 'error');
            return;
        }
        
        // Additional validation for meaningful content
        const meaningfulWords = text.trim().split(/\s+/).filter(word => word.length > 2);
        if (meaningfulWords.length < 5) {
            console.warn('Very little meaningful content found:', meaningfulWords.length, 'words');
            statusDiv.classList.add('hidden');
            showToast('Job description contains very little content. Please check the file or try copying and pasting the text directly.', 'error');
            return;
        }
        
        statusText.textContent = 'Upload successful!';
        jobDescription.value = text;
        updateCharCount();
        
        console.log('JD processing completed:', {
            fileName: file.name,
            textLength: text.length,
            jobDescriptionValueLength: jobDescription.value.length,
            textPreview: text.substring(0, 200)
        });
        
        checkAnalyzeButton(); // Check button state after setting JD
        
        // Hide status after success
        setTimeout(() => {
            statusDiv.classList.add('hidden');
        }, 2000);
        
        showToast('Job description uploaded successfully!', 'success');
        console.log('JD file processed successfully');
        console.log('Final text length:', jobDescription.value.length);
    } catch (error) {
        console.error('Error processing JD file:', error);
        console.error('Error stack:', error.stack);
        statusDiv.classList.add('hidden');
        showToast(`Error processing job description file: ${error.message}. Try copying and pasting the text directly.`, 'error');
    }
}

function updateCharCount() {
    const count = jobDescription.value.length;
    charCount.textContent = `${count} characters`;
}

function checkAnalyzeButton() {
    const hasResume = resumeText.length > 0;
    const hasJD = jobDescription.value.trim().length > 0;
    
    console.log('Checking analyze button state:', {
        hasResume: hasResume,
        hasJD: hasJD,
        resumeTextLength: resumeText.length,
        jobDescriptionLength: jobDescription.value.trim().length,
        resumeTextPreview: resumeText.substring(0, 100),
        jobDescriptionPreview: jobDescription.value.trim().substring(0, 100)
    });
    
    // Enable JD-based analysis if both resume and JD are provided
    analyzeBtn.disabled = !(hasResume && hasJD);
    
    // Enable standalone analysis if only resume is provided
    const standaloneBtn = document.getElementById('standaloneAnalyzeBtn');
    if (standaloneBtn) {
        standaloneBtn.disabled = !hasResume;
    }
    
    console.log('Button states:', {
        analyzeBtnDisabled: analyzeBtn.disabled,
        standaloneBtnDisabled: standaloneBtn ? standaloneBtn.disabled : 'not found'
    });
}

// Analysis functions
async function analyzeResume() {
    if (!resumeText || resumeText.trim().length === 0) {
        showToast('Please upload a resume first.', 'error');
        return;
    }
    
    if (!jobDescription.value || jobDescription.value.trim().length === 0) {
        showToast('Please provide a job description.', 'error');
        return;
    }

    console.log('Starting JD-based analysis');
    console.log('Resume text length:', resumeText.length);
    console.log('JD text length:', jobDescription.value.length);

    analysisMode = 'jd';
    await performAnalysis(resumeText, jobDescription.value);
}

async function analyzeResumeStandalone() {
    if (!resumeText) {
        showToast('Please upload a resume first.', 'error');
        return;
    }

    analysisMode = 'standalone';
    await performAnalysis(resumeText, '');
}

async function performAnalysis(resume, jd) {
    // Show loading
    uploadSection.classList.add('hidden');
    loadingSection.classList.remove('hidden');

    try {
        // Simulate processing delay for better UX
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Perform analysis
        let results;
        if (analysisMode === 'jd') {
            results = await performATSAnalysis(resume, jd);
        } else {
            results = await performStandaloneAnalysis(resume);
        }

        // Validate results
        if (!results) {
            throw new Error('Analysis failed to produce results');
        }

        analysisResults = results;

        // Display results
        displayResults(analysisResults);

        // Hide loading, show results
        loadingSection.classList.add('hidden');
        resultsSection.classList.remove('hidden');

        // Animate results
        animateResults();

        const analysisType = analysisMode === 'jd' ? 'ATS analysis' : 'resume analysis';
        showToast(`${analysisType} complete!`, 'success');

    } catch (error) {
        console.error('Analysis error:', error);
        const errorMessage = error.message || 'Unknown error occurred during analysis';
        showToast(`Analysis error: ${errorMessage}`, 'error');
        
        // Reset UI
        loadingSection.classList.add('hidden');
        uploadSection.classList.remove('hidden');
    }
}

async function performStandaloneAnalysis(resume) {
    try {
        // Validate input
        if (!resume || typeof resume !== 'string') {
            throw new Error('Invalid resume text provided');
        }

        // Extract skills and rate them
        const skillRatings = extractAndRateSkills(resume);
        
        // Analyze resume sections
        const sections = analyzeResumeSections(resume);
        
        // Calculate overall resume score
        const resumeScore = calculateResumeScore(resume, sections, skillRatings);
        
        // Generate suggestions based on resume analysis
        const suggestions = generateStandaloneSuggestions(sections, skillRatings, resume);
        
        // Extract key metrics
        const metrics = extractResumeMetrics(resume);
        
        return {
            mode: 'standalone',
            resumeScore: Math.round(resumeScore),
            skillRatings: skillRatings || [],
            sections: sections || {},
            suggestions: suggestions || [],
            metrics: metrics || {},
            totalSkills: (skillRatings || []).length
        };
    } catch (error) {
        console.error('Standalone analysis error:', error);
        throw new Error(`Standalone analysis failed: ${error.message}`);
    }
}

function extractAndRateSkills(resume) {
    try {
        // Validate input
        if (!resume || typeof resume !== 'string') {
            console.warn('Invalid resume input for skill extraction');
            return [];
        }

        console.log('🔍 Starting skill extraction from resume...');
        console.log('📄 Resume length:', resume.length);
        console.log('📝 Resume preview:', resume.substring(0, 200) + '...');

        const resumeLower = resume.toLowerCase();
        const foundSkills = [];
        
        // Simplified and more flexible skill patterns
        const skillPatterns = {
            'Technical / Hard Skills': [
                'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'swift', 'kotlin', 
                'go', 'rust', 'typescript', 'scala', 'perl', 'r programming', 'matlab', 'sql', 'html', 'css', 
                'git', 'docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'gcp', 'linux', 'ubuntu', 
                'windows', 'macos', 'mongodb', 'postgresql', 'mysql', 'redis', 'firebase', 'node.js', 
                'react', 'angular', 'vue', 'django', 'flask', 'spring', 'laravel', 'rails', 'express',
                'tensorflow', 'pytorch', 'pandas', 'numpy', 'jupyter', 'spark', 'hadoop', 'tableau', 
                'excel', 'sap', 'salesforce', 'jira', 'slack', 'figma', 'photoshop', 'illustrator'
            ],
            'Analytical Skills': [
                'data analysis', 'problem solving', 'critical thinking', 'research', 'forecasting', 
                'analytics', 'statistics', 'data mining', 'predictive modeling', 'data visualization', 
                'business intelligence', 'quantitative analysis', 'qualitative analysis', 'hypothesis testing'
            ],
            'Domain / Functional Skills': [
                'finance', 'marketing', 'hr', 'human resources', 'supply chain', 'logistics', 
                'backend development', 'data science', 'frontend development', 'fullstack development', 
                'mobile development', 'devops', 'cybersecurity', 'blockchain', 'iot', 'gaming', 
                'fintech', 'healthcare', 'education', 'retail', 'ecommerce', 'manufacturing', 'consulting'
            ],
            'Communication Skills': [
                'communication', 'presentation', 'documentation', 'public speaking', 'storytelling', 
                'technical writing', 'business writing', 'report writing', 'email communication', 
                'meeting facilitation', 'negotiation', 'stakeholder communication'
            ],
            'Leadership & Management': [
                'leadership', 'project management', 'stakeholder management', 'decision making', 
                'strategic planning', 'resource management', 'team building', 'mentoring', 'coaching', 
                'performance management', 'change management', 'conflict resolution', 'delegation', 'motivation'
            ],
            'Interpersonal Skills': [
                'collaboration', 'client handling', 'negotiation', 'relationship building', 'networking', 
                'teamwork', 'empathy', 'active listening', 'conflict management', 'persuasion', 
                'influence', 'trust building', 'customer service', 'people skills'
            ],
            'Operational / Execution Skills': [
                'process management', 'workflow optimization', 'execution capability', 'task prioritization', 
                'time management', 'efficiency improvement', 'quality control', 'process automation', 
                'resource allocation', 'capacity planning', 'service delivery', 'operations management'
            ],
            'Creative Skills': [
                'design thinking', 'content creation', 'innovation', 'ui', 'ux', 'graphic design', 
                'creative writing', 'branding', 'visual design', 'user experience', 'user interface', 
                'prototyping', 'wireframing', 'creative strategy', 'art direction', 'video production'
            ],
            'Digital & Tool Proficiency': [
                'crm', 'analytics tools', 'automation tools', 'office tools', 'digital marketing', 
                'social media', 'project management tools', 'collaboration tools', 'communication tools', 
                'productivity tools', 'cloud tools', 'security tools', 'monitoring tools', 'testing tools'
            ],
            'AI & Automation Skills': [
                'ai', 'machine learning', 'deep learning', 'natural language processing', 'computer vision', 
                'robotic process automation', 'intelligent automation', 'ai strategy', 'ml engineering', 
                'data engineering', 'ai ethics', 'automation', 'prompt engineering'
            ],
            'Research & Strategy': [
                'market research', 'business strategy', 'competitive analysis', 'planning', 
                'strategic analysis', 'market analysis', 'industry research', 'trend research', 
                'user research', 'product research', 'technology research', 'competitive intelligence'
            ],
            'Sales & Business Development': [
                'lead generation', 'sales strategy', 'crm handling', 'revenue growth', 
                'business development', 'sales management', 'account management', 'sales forecasting', 
                'sales analytics', 'customer acquisition', 'sales funnel', 'closing skills'
            ],
            'Customer & Client Management': [
                'key account management', 'customer success', 'relationship management', 
                'retention strategies', 'customer service', 'customer support', 'client relations', 
                'account management', 'customer experience', 'customer journey', 'customer loyalty'
            ],
            'Project & Product Management': [
                'agile', 'scrum', 'sdlc', 'product lifecycle', 'roadmapping', 'product management', 
                'project planning', 'sprint planning', 'release management', 'backlog management', 
                'user stories', 'epic management', 'feature prioritization', 'product strategy'
            ],
            'Data & Reporting': [
                'dashboard creation', 'reporting', 'kpi tracking', 'data visualization', 
                'business reporting', 'financial reporting', 'performance reporting', 'data analysis', 
                'data interpretation', 'data storytelling', 'executive reporting', 'automated reporting'
            ],
            'Compliance & Governance': [
                'risk management', 'regulatory compliance', 'documentation standards', 'audit management', 
                'policy development', 'compliance monitoring', 'governance frameworks', 'internal controls', 
                'ethical standards', 'legal compliance', 'industry regulations', 'data protection'
            ],
            'Language Skills': [
                'english', 'spanish', 'french', 'german', 'chinese', 'japanese', 'korean', 
                'portuguese', 'russian', 'arabic', 'hindi', 'italian', 'dutch', 'multilingual', 
                'translation', 'interpretation', 'business english'
            ],
            'Personal Effectiveness': [
                'time management', 'adaptability', 'learning ability', 'attention to detail', 
                'self-motivation', 'discipline', 'organization', 'planning', 'prioritization', 
                'goal setting', 'stress management', 'work-life balance', 'resilience', 'problem-solving', 
                'critical thinking', 'creativity', 'innovation', 'continuous learning'
            ]
        };

        console.log('📊 Checking', Object.keys(skillPatterns).length, 'skill categories...');

        // Extract skills using simple text matching
        Object.entries(skillPatterns).forEach(([category, skills]) => {
            console.log(`🔍 Checking category: ${category}`);
            const categorySkills = [];
            
            skills.forEach(skill => {
                // Skip single letters and very short terms
                if (skill.length <= 1) {
                    return;
                }
                
                // Check for exact word boundaries or partial matches
                const patterns = [
                    new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'),
                    new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(' ', '\\s*')}\\b`, 'gi'),
                    new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
                ];
                
                let found = false;
                for (const pattern of patterns) {
                    const matches = resumeLower.match(pattern);
                    if (matches && matches.length > 0) {
                        // Additional validation to avoid false positives
                        const validMatches = matches.filter(match => {
                            // Filter out single letters and common non-skill matches
                            if (match.length <= 1) return false;
                            
                            // Filter out common words that might match skills
                            const commonFalsePositives = ['r', 'c', 'a', 'i', 'o', 's', 't', 'd', 'l', 'n', 'm', 'p', 'b', 'g', 'h', 'j', 'k', 'f', 'v', 'w', 'x', 'y', 'z', 'q', 'u', 'e'];
                            if (commonFalsePositives.includes(match.toLowerCase())) return false;
                            
                            // Ensure the match has enough context
                            const contextLength = 50;
                            const matchIndex = resumeLower.indexOf(match);
                            const start = Math.max(0, matchIndex - contextLength);
                            const end = Math.min(resumeLower.length, matchIndex + match.length + contextLength);
                            const context = resumeLower.substring(start, end);
                            
                            // Check if the match appears in a skill-related context
                            const skillContexts = [
                                'skill', 'experience', 'proficient', 'expert', 'knowledge', 'familiar',
                                'developed', 'used', 'worked', 'implemented', 'created', 'designed',
                                'programming', 'language', 'framework', 'tool', 'software', 'technology',
                                'database', 'system', 'application', 'platform', 'api', 'library'
                            ];
                            
                            return skillContexts.some(contextWord => context.includes(contextWord));
                        });
                        
                        if (validMatches.length > 0) {
                            found = true;
                            const frequency = validMatches.length;
                            const rating = calculateSkillRating(skill, frequency, resumeLower);
                            
                            categorySkills.push({
                                name: skill,
                                category: category,
                                rating: rating,
                                frequency: frequency,
                                confidence: Math.min(100, frequency * 20)
                            });
                            break;
                        }
                    }
                }
            });
            
            if (categorySkills.length > 0) {
                console.log(`✅ Skills found in ${category}:`, categorySkills.map(s => s.name));
                foundSkills.push(...categorySkills);
            } else {
                console.log(`❌ No skills found in ${category}`);
            }
        });

        console.log('🎯 Total skills found before filtering:', foundSkills.length);

        // If no skills found, try a more aggressive approach
        if (foundSkills.length === 0) {
            console.log('🔄 Trying aggressive skill detection...');
            
            // Common technical words that might be skills (minimum 3 characters)
            const commonTechWords = [
                'software', 'development', 'programming', 'coding', 'database', 'web', 'application',
                'system', 'network', 'security', 'testing', 'deployment', 'integration', 'api', 'framework',
                'library', 'algorithm', 'architecture', 'design', 'interface', 'backend', 'frontend',
                'fullstack', 'mobile', 'cloud', 'devops', 'agile', 'scrum', 'methodology', 'solution',
                'platform', 'technology', 'infrastructure', 'automation', 'script', 'code', 'technical',
                'data', 'analysis', 'server', 'client', 'service', 'component', 'module'
            ];
            
            commonTechWords.forEach(word => {
                if (word.length >= 3 && resumeLower.includes(word)) {
                    const frequency = (resumeLower.match(new RegExp(word, 'g')) || []).length;
                    if (frequency >= 2) {
                        // Additional context validation
                        const contexts = resumeLower.match(new RegExp(`.{0,30}${word}.{0,30}`, 'g')) || [];
                        const validContexts = contexts.filter(context => {
                            const skillContexts = [
                                'skill', 'experience', 'proficient', 'expert', 'knowledge', 'familiar',
                                'developed', 'used', 'worked', 'implemented', 'created', 'designed',
                                'programming', 'language', 'framework', 'tool', 'software', 'technology'
                            ];
                            return skillContexts.some(contextWord => context.includes(contextWord));
                        });
                        
                        if (validContexts.length > 0) {
                            foundSkills.push({
                                name: word,
                                category: 'Technical Terms',
                                rating: Math.min(10, frequency * 1.5),
                                frequency: frequency,
                                confidence: Math.min(80, frequency * 15)
                            });
                        }
                    }
                }
            });
        }

        console.log('🎯 Final skills found:', foundSkills.length);
        console.log('📋 Skills detected:', foundSkills.map(s => `${s.name} (${s.category})`));

        // Sort by rating and take top 10
        foundSkills.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        return foundSkills.slice(0, 10);
    } catch (error) {
        console.error('❌ Skill extraction error:', error);
        return [];
    }
}

function calculateSkillRating(skill, frequency, resumeText) {
    let rating = Math.min(10, frequency * 2); // Base rating from frequency
    
    // Boost rating based on context
    const contexts = [
        `expert in ${skill}`,
        `proficient in ${skill}`,
        `skilled in ${skill}`,
        `${skill} developer`,
        `${skill} engineer`,
        `${skill} experience`,
        `years of ${skill}`,
        `${skill} project`,
        `lead ${skill}`,
        `senior ${skill}`
    ];
    
    contexts.forEach(context => {
        if (resumeText.includes(context)) {
            rating += 1;
        }
    });
    
    // Check for years of experience
    const yearRegex = new RegExp(`(\\d+)\\+?\\s*(years?|yrs?)\\s*(?:of\\s+)?(?:experience\\s*(?:with|in)?)?\\s*${skill}`, 'i');
    const yearMatch = resumeText.match(yearRegex);
    if (yearMatch) {
        const years = parseInt(yearMatch[1]);
        rating += Math.min(3, Math.floor(years / 2));
    }
    
    return Math.min(10, Math.round(rating));
}

function calculateResumeScore(resume, sections, skillRatings) {
    let score = 0;
    
    // Section completeness (30 points)
    let sectionScore = 0;
    if (sections.hasContact) sectionScore += 6;
    if (sections.hasExperience) sectionScore += 8;
    if (sections.hasEducation) sectionScore += 6;
    if (sections.hasSkills) sectionScore += 6;
    if (sections.hasSummary) sectionScore += 4;
    score += sectionScore;
    
    // Skills rating (30 points)
    const avgSkillRating = skillRatings.length > 0 ? 
        skillRatings.reduce((sum, skill) => sum + skill.rating, 0) / skillRatings.length : 0;
    score += (avgSkillRating / 10) * 30;
    
    // Content quality (25 points)
    const wordCount = resume.split(/\s+/).length;
    if (wordCount >= 200 && wordCount <= 800) score += 15;
    else if (wordCount >= 100 && wordCount <= 1000) score += 10;
    else if (wordCount >= 50) score += 5;
    
    // Professional language (10 points)
    const professionalWords = ['developed', 'managed', 'led', 'implemented', 'created', 'designed', 'optimized', 'improved', 'achieved', 'coordinated'];
    const professionalCount = professionalWords.filter(word => 
        resume.toLowerCase().includes(word)
    ).length;
    score += Math.min(10, professionalCount);
    
    // Formatting and structure (5 points)
    if (resume.includes('@') && resume.includes('.')) score += 2; // Has email
    if (resume.split('\n').length > 5) score += 2; // Has structure
    if (resume.length > 500) score += 1; // Substantial content
    
    return Math.min(100, score);
}

function extractResumeMetrics(resume) {
    const words = resume.split(/\s+/);
    const sentences = resume.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const paragraphs = resume.split(/\n\n+/).filter(p => p.trim().length > 0);
    
    return {
        wordCount: words.length,
        sentenceCount: sentences.length,
        paragraphCount: paragraphs.length,
        averageWordsPerSentence: Math.round(words.length / sentences.length),
        characterCount: resume.length,
        readingTime: Math.ceil(words.length / 200) // Assuming 200 WPM reading speed
    };
}

function generateStandaloneSuggestions(sections, skillRatings, resume) {
    const suggestions = [];
    
    // Section suggestions
    if (!sections.hasSummary) {
        suggestions.push({
            type: 'structure',
            priority: 'high',
            title: 'Add Professional Summary',
            description: 'A compelling summary at the top helps recruiters quickly understand your value proposition',
            action: 'Add a 2-3 sentence summary highlighting your key achievements and career goals'
        });
    }
    
    if (!sections.hasSkills) {
        suggestions.push({
            type: 'structure',
            priority: 'high',
            title: 'Create Dedicated Skills Section',
            description: 'A separate skills section helps both ATS systems and human readers identify your capabilities',
            action: 'List your technical and soft skills in a dedicated section with categories'
        });
    }
    
    if (!sections.hasExperience) {
        suggestions.push({
            type: 'structure',
            priority: 'high',
            title: 'Add Work Experience Section',
            description: 'Experience section is crucial for demonstrating your professional background',
            action: 'Include your work history with company names, positions, dates, and achievements'
        });
    }
    
    // Skill suggestions
    const highRatedSkills = skillRatings.filter(skill => skill.rating >= 7);
    const lowRatedSkills = skillRatings.filter(skill => skill.rating <= 4);
    
    if (highRatedSkills.length > 0) {
        suggestions.push({
            type: 'skills',
            priority: 'medium',
            title: 'Highlight Your Strong Skills',
            description: `You have strong expertise in: ${highRatedSkills.slice(0, 3).map(s => s.name).join(', ')}`,
            action: 'Consider placing these skills prominently in your summary and experience sections'
        });
    }
    
    if (lowRatedSkills.length > 0) {
        suggestions.push({
            type: 'skills',
            priority: 'medium',
            title: 'Strengthen Skill Descriptions',
            description: `Some skills need more detail: ${lowRatedSkills.slice(0, 3).map(s => s.name).join(', ')}`,
            action: 'Add specific projects, achievements, or years of experience for these skills'
        });
    }
    
    // Content suggestions
    const wordCount = resume.split(/\s+/).length;
    if (wordCount < 200) {
        suggestions.push({
            type: 'content',
            priority: 'high',
            title: 'Expand Your Resume Content',
            description: 'Your resume appears brief. Add more detail about your experience and achievements',
            action: 'Elaborate on your responsibilities, projects, and quantify your achievements'
        });
    } else if (wordCount > 1000) {
        suggestions.push({
            type: 'content',
            priority: 'medium',
            title: 'Condense Your Resume',
            description: 'Your resume is quite lengthy. Consider making it more concise',
            action: 'Focus on most relevant experiences and remove less important details'
        });
    }
    
    // Professional language suggestions
    const actionVerbs = ['developed', 'managed', 'led', 'implemented', 'created', 'designed', 'optimized', 'improved', 'achieved', 'coordinated'];
    const actionVerbCount = actionVerbs.filter(verb => 
        resume.toLowerCase().includes(verb)
    ).length;
    
    if (actionVerbCount < 5) {
        suggestions.push({
            type: 'language',
            priority: 'medium',
            title: 'Use More Action Verbs',
            description: 'Strong action verbs make your resume more impactful',
            action: 'Replace passive phrases with action verbs like "developed", "managed", "led", etc.'
        });
    }
    
    return suggestions;
}

async function performATSAnalysis(resume, jd) {
    try {
        console.log('Starting ATS analysis');
        console.log('Resume length:', resume.length);
        console.log('JD length:', jd.length);
        
        // Extract keywords from job description
        const jdKeywords = extractKeywords(jd);
        console.log('JD keywords extracted:', jdKeywords.length);
        
        const resumeKeywords = extractKeywords(resume);
        console.log('Resume keywords extracted:', resumeKeywords.length);

        // Calculate matches
        const matchedKeywords = jdKeywords.filter(keyword => 
            resumeKeywords.some(rKeyword => 
                rKeyword.toLowerCase().includes(keyword.toLowerCase()) ||
                keyword.toLowerCase().includes(rKeyword.toLowerCase())
            )
        );
        
        const missingKeywords = jdKeywords.filter(keyword => 
            !matchedKeywords.includes(keyword)
        );
        
        console.log('Matched keywords:', matchedKeywords.length);
        console.log('Missing keywords:', missingKeywords.length);

        // Calculate scores
        const keywordMatchPercentage = (matchedKeywords.length / jdKeywords.length) * 100;
        
        // ATS score calculation (simplified algorithm)
        const atsScore = calculateATSScore(resume, jd, matchedKeywords, missingKeywords);
        
        // Job match percentage
        const jobMatchPercentage = calculateJobMatch(resume, jd, matchedKeywords);

        // Generate suggestions
        const suggestions = generateSuggestions(missingKeywords, resume, jd);

        console.log('ATS analysis completed successfully');
        
        return {
            atsScore: Math.round(atsScore),
            jobMatchPercentage: Math.round(jobMatchPercentage),
            keywordMatchPercentage: Math.round(keywordMatchPercentage),
            matchedKeywords,
            missingKeywords,
            suggestions,
            totalKeywords: jdKeywords.length,
            resumeSections: analyzeResumeSections(resume)
        };
    } catch (error) {
        console.error('ATS analysis error:', error);
        throw new Error(`ATS analysis failed: ${error.message}`);
    }
}

function extractKeywords(text) {
    // Professional skills and technical keywords only
    const professionalSkills = [
        // Programming Languages
        'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'swift', 'kotlin', 'go', 'rust', 'typescript', 'scala', 'perl', 'r programming', 'matlab', 'objective-c',
        // Web Technologies
        'html', 'css', 'react', 'angular', 'vue', 'nodejs', 'express', 'django', 'flask', 'spring', 'laravel', 'rails', 'asp.net', 'next.js', 'gatsby', 'webpack', 'babel', 'sass', 'less', 'tailwind', 'bootstrap',
        // Databases
        'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'cassandra', 'oracle', 'sqlite', 'firebase', 'supabase', 'dynamodb', 'mariadb', 'neo4j',
        // Cloud & DevOps
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab', 'circleci', 'terraform', 'ansible', 'puppet', 'chef', 'vagrant', 'nginx', 'apache', 'ci/cd', 'microservices', 'serverless',
        // Mobile Development
        'ios', 'android', 'react native', 'flutter', 'xamarin', 'cordova', 'ionic', 'swiftui', 'jetpack compose', 'kotlin multiplatform',
        // Data Science & AI
        'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'data analysis', 'nlp', 'computer vision', 'statistics', 'artificial intelligence', 'ml', 'ai', 'data science', 'analytics',
        // Business & Management
        'project management', 'agile', 'scrum', 'leadership', 'team management', 'strategic planning', 'business analysis', 'product management', 'marketing', 'sales', 'stakeholder management', 'risk management', 'budgeting',
        // Design & UX
        'ui design', 'ux design', 'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator', 'wireframing', 'prototyping', 'responsive design', 'user experience', 'user interface', 'design thinking',
        // Soft Skills
        'communication', 'teamwork', 'problem solving', 'critical thinking', 'creativity', 'adaptability', 'time management', 'collaboration', 'presentation', 'negotiation', 'mentoring', 'decision making',
        // Tools & Software
        'git', 'github', 'gitlab', 'jira', 'slack', 'microsoft office', 'google workspace', 'vs code', 'intellij', 'postman', 'linux', 'ubuntu', 'windows', 'macos', 'api', 'rest', 'graphql', 'json', 'xml',
        // Security
        'cybersecurity', 'encryption', 'authentication', 'authorization', 'oauth', 'jwt', 'ssl', 'tls', 'firewall', 'penetration testing', 'vulnerability assessment',
        // Testing
        'unit testing', 'integration testing', 'e2e testing', 'jest', 'mocha', 'cypress', 'selenium', 'testing', 'quality assurance', 'qa', 'automation',
        // Architecture
        'microservices', 'monolith', 'serverless', 'event-driven', 'domain driven design', 'ddd', 'clean architecture', 'mvc', 'mvp', 'mvvm',
        // Performance
        'performance optimization', 'caching', 'load balancing', 'scaling', 'monitoring', 'logging', 'metrics', 'apm', 'observability'
    ];

    // Filter out common English words and focus on professional terms
    const commonWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'job', 'description', 'looking', 'skilled', 'backend', 'build', 'maintain', 'ideal', 'should', 'have', 'along', 'solid', 'performance', 'optimization', 'key', 'responsibilities', 'using', 'restful', 'event'
    ]);

    // Extract words and clean them
    const words = text.toLowerCase()
        .replace(/[^\w\s\-]/g, ' ') // Replace special chars with spaces
        .split(/\s+/)
        .filter(word => word.length > 2) // Keep words longer than 2 chars
        .filter(word => !commonWords.has(word)) // Remove common words
        .filter(word => !/^\d+$/.test(word)) // Remove pure numbers
        .map(word => word.replace(/[^a-zA-Z0-9\-]/g, '')) // Clean remaining words
        .filter(word => word.length > 2); // Filter again after cleaning

    // Count word frequency
    const wordFrequency = {};
    words.forEach(word => {
        wordFrequency[word] = (wordFrequency[word] || 0) + 1;
    });

    // Create keyword list with professional skills prioritized
    const keywords = [];
    const processedWords = new Set();

    // First, add professional skills that appear in text
    professionalSkills.forEach(skill => {
        const skillLower = skill.toLowerCase();
        if (words.includes(skillLower) && !processedWords.has(skillLower)) {
            keywords.push(skill);
            processedWords.add(skillLower);
        }
    });

    // Then add other frequent words that aren't common words
    Object.entries(wordFrequency)
        .sort((a, b) => b[1] - a[1]) // Sort by frequency
        .forEach(([word, frequency]) => {
            if (frequency >= 2 && !processedWords.has(word) && keywords.length < 50) {
                keywords.push(word);
                processedWords.add(word);
            }
        });

    return keywords.slice(0, 50); // Return top 50 keywords
}

function calculateATSScore(resume, jd, matchedKeywords, missingKeywords) {
    let score = 50; // Base score

    // Keyword matching (40% of score)
    const keywordScore = (matchedKeywords.length / (matchedKeywords.length + missingKeywords.length)) * 40;
    score += keywordScore;

    // Section presence (20% of score)
    const sections = analyzeResumeSections(resume);
    let sectionScore = 0;
    if (sections.hasExperience) sectionScore += 5;
    if (sections.hasEducation) sectionScore += 5;
    if (sections.hasSkills) sectionScore += 5;
    if (sections.hasContact) sectionScore += 5;
    score += sectionScore;

    // Length and formatting (20% of score)
    if (resume.length > 200 && resume.length < 2000) score += 10;
    if (resume.includes('@') && resume.includes('.')) score += 10; // Email presence

    // Structure and readability (20% of score)
    const sentences = resume.split(/[.!?]+/).length;
    if (sentences > 10 && sentences < 100) score += 10;
    if (resume.split('\n').length > 5) score += 10; // Has structure

    return Math.min(100, Math.round(score));
}

function calculateJobMatch(resume, jd, matchedKeywords) {
    // Simple similarity calculation
    const resumeWords = resume.toLowerCase().split(/\s+/);
    const jdWords = jd.toLowerCase().split(/\s+/);
    
    let commonWords = 0;
    jdWords.forEach(word => {
        if (resumeWords.includes(word) && word.length > 3) {
            commonWords++;
        }
    });
    
    const similarity = (commonWords / jdWords.length) * 100;
    
    // Combine with keyword matching
    const keywordScore = (matchedKeywords.length / Math.max(1, jdWords.length / 10)) * 50;
    
    return Math.min(100, similarity * 0.5 + keywordScore);
}

function analyzeResumeSections(resume) {
    const lowerResume = resume.toLowerCase();
    
    return {
        hasContact: /@|\.com|phone|telephone/.test(lowerResume),
        hasExperience: /experience|work|employment|career/.test(lowerResume),
        hasEducation: /education|university|college|degree/.test(lowerResume),
        hasSkills: /skills|technologies|competencies|abilities/.test(lowerResume),
        hasSummary: /summary|objective|profile|about/.test(lowerResume)
    };
}

function generateSuggestions(missingKeywords, resume, jd) {
    const suggestions = [];

    // Keyword suggestions
    if (missingKeywords.length > 0) {
        suggestions.push({
            type: 'keywords',
            priority: 'high',
            title: 'Add Missing Keywords',
            description: `Consider adding these keywords to your resume: ${missingKeywords.slice(0, 5).join(', ')}`,
            action: 'Add these keywords to your skills or experience sections'
        });
    }

    // Section suggestions
    const sections = analyzeResumeSections(resume);
    if (!sections.hasSummary) {
        suggestions.push({
            type: 'structure',
            priority: 'medium',
            title: 'Add Professional Summary',
            description: 'A strong summary at the top helps recruiters quickly understand your value',
            action: 'Add a 2-3 sentence summary highlighting your key achievements'
        });
    }

    if (!sections.hasSkills) {
        suggestions.push({
            type: 'structure',
            priority: 'high',
            title: 'Add Skills Section',
            description: 'A dedicated skills section helps ATS systems identify your capabilities',
            action: 'Create a skills section listing your technical and soft skills'
        });
    }

    // Formatting suggestions
    if (resume.length < 300) {
        suggestions.push({
            type: 'content',
            priority: 'high',
            title: 'Expand Your Content',
            description: 'Your resume appears to be quite brief. Consider adding more detail about your experience',
            action: 'Add specific achievements and quantifiable results'
        });
    }

    // AI-powered suggestions (simulated)
    suggestions.push({
        type: 'ai',
        priority: 'medium',
        title: 'Quantify Your Achievements',
        description: 'Use numbers and metrics to demonstrate your impact',
        action: 'Replace "managed team" with "managed team of 5 people, increasing productivity by 25%"'
    });

    return suggestions;
}

function displayResults(results) {
    if (results.mode === 'standalone') {
        displayStandaloneResults(results);
    } else {
        displayJDResults(results);
    }
}

function displayStandaloneResults(results) {
    // Update main score
    document.getElementById('atsScore').textContent = results.resumeScore + '%';
    document.getElementById('matchPercentage').textContent = Math.round(results.totalSkills * 10) + '%';
    document.getElementById('keywordsFound').textContent = results.totalSkills + '/10';

    // Update labels for standalone mode
    document.getElementById('scoreLabel').textContent = 'Resume Score';
    document.getElementById('matchLabel').textContent = 'Skills Coverage';
    document.getElementById('keywordsLabel').textContent = 'Skills Detected';

    // Update progress bars
    setTimeout(() => {
        document.getElementById('atsScoreBar').style.width = results.resumeScore + '%';
        document.getElementById('matchBar').style.width = (results.totalSkills * 10) + '%';
        document.getElementById('keywordsBar').style.width = (results.totalSkills * 10) + '%';
    }, 100);

    // Display skills with ratings
    displaySkillRatings(results.skillRatings);
    
    // Display specific skills list
    displaySpecificSkills(results.skillRatings);
    
    // Display skills breakdown by category
    displaySkillsBreakdown(results.skillRatings);

    // Hide keyword sections for standalone mode
    document.getElementById('matchedKeywordsSection').style.display = 'none';
    document.getElementById('missingKeywordsSection').style.display = 'none';
    
    // Show skills-specific sections
    document.getElementById('skillsBreakdownSection').style.display = 'block';

    // Display suggestions
    displaySuggestions(results.suggestions);
}

function displayJDResults(results) {
    // Update score displays
    document.getElementById('atsScore').textContent = results.atsScore + '%';
    document.getElementById('matchPercentage').textContent = results.jobMatchPercentage + '%';
    document.getElementById('keywordsFound').textContent = results.matchedKeywords.length + '/' + results.totalKeywords;

    // Reset labels for JD mode
    document.getElementById('scoreLabel').textContent = 'ATS Score';
    document.getElementById('matchLabel').textContent = 'Job Match';
    document.getElementById('keywordsLabel').textContent = 'Keywords Matched';

    // Update progress bars
    setTimeout(() => {
        document.getElementById('atsScoreBar').style.width = results.atsScore + '%';
        document.getElementById('matchBar').style.width = results.jobMatchPercentage + '%';
        document.getElementById('keywordsBar').style.width = (results.matchedKeywords.length / results.totalKeywords * 100) + '%';
    }, 100);

    // Display keywords
    displayKeywords('matchedKeywords', results.matchedKeywords, 'matched');
    displayKeywords('missingKeywords', results.missingKeywords, 'missing');

    // Show keyword sections for JD mode
    document.getElementById('matchedKeywordsSection').style.display = 'block';
    document.getElementById('missingKeywordsSection').style.display = 'block';
    
    // Hide skills-specific sections in JD mode
    document.getElementById('skillsBreakdownSection').style.display = 'none';

    // Display suggestions
    displaySuggestions(results.suggestions);
}

function displaySpecificSkills(skillRatings) {
    const container = document.getElementById('specificSkillsList');
    
    if (!container) {
        console.error('Specific skills container not found');
        return;
    }
    
    container.innerHTML = '';

    if (!skillRatings || skillRatings.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm">No skills detected in resume</p>';
        return;
    }

    // Display top 10 skills in a clean list format
    skillRatings.slice(0, 10).forEach((skill, index) => {
        const skillItem = document.createElement('div');
        skillItem.className = 'flex items-center justify-between p-3 bg-black/30 rounded-lg border border-white/10 hover:bg-black/40 transition-colors duration-200';
        skillItem.style.animationDelay = `${index * 0.1}s`;
        skillItem.classList.add('result-card');

        const rating = skill.rating || 0;
        const ratingColor = rating >= 8 ? 'green' : rating >= 5 ? 'yellow' : 'red';
        const category = skill.category || 'Unknown';
        const frequency = skill.frequency || 0;

        skillItem.innerHTML = `
            <div class="flex items-center space-x-3">
                <div class="w-8 h-8 rounded-full bg-${ratingColor}-500/20 flex items-center justify-center">
                    <span class="text-${ratingColor}-400 text-sm font-bold">${index + 1}</span>
                </div>
                <div>
                    <div class="font-semibold text-white capitalize">${skill.name}</div>
                    <div class="text-xs text-gray-400">${category}</div>
                </div>
            </div>
            <div class="flex items-center space-x-3">
                <div class="text-right">
                    <div class="text-lg font-bold text-${ratingColor}-400">${rating}/10</div>
                    <div class="text-xs text-gray-400">${frequency} mention${frequency !== 1 ? 's' : ''}</div>
                </div>
            </div>
        `;

        container.appendChild(skillItem);
    });
}

function displaySkillsBreakdown(skillRatings) {
    const container = document.getElementById('skillsBreakdown');
    
    if (!container) {
        console.error('Skills breakdown container not found');
        return;
    }
    
    container.innerHTML = '';

    if (!skillRatings || skillRatings.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm col-span-full">No skills to categorize</p>';
        return;
    }

    // Group skills by category
    const skillsByCategory = {};
    skillRatings.forEach(skill => {
        const category = skill.category || 'Unknown';
        if (!skillsByCategory[category]) {
            skillsByCategory[category] = [];
        }
        skillsByCategory[category].push(skill);
    });

    // Display each category in a card
    Object.entries(skillsByCategory).forEach(([category, skills], index) => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'bg-black/30 rounded-xl p-4 border border-white/10 result-card hover:bg-black/40 transition-all duration-300';
        categoryDiv.style.animationDelay = `${index * 0.1}s`;

        const avgRating = skills.reduce((sum, skill) => sum + (skill.rating || 0), 0) / skills.length;
        const categoryColor = avgRating >= 8 ? 'green' : avgRating >= 5 ? 'yellow' : 'red';

        categoryDiv.innerHTML = `
            <div class="flex items-center justify-between mb-4">
                <h4 class="font-semibold text-white text-lg">${category}</h4>
                <div class="flex items-center space-x-2">
                    <div class="w-8 h-8 bg-${categoryColor}-500/20 rounded-lg flex items-center justify-center">
                        <span class="text-${categoryColor}-400 text-sm font-bold">${avgRating.toFixed(1)}</span>
                    </div>
                    <span class="text-gray-400 text-sm">${skills.length} skill${skills.length !== 1 ? 's' : ''}</span>
                </div>
            </div>
            <div class="space-y-3">
                ${skills.map(skill => {
                    const skillRating = skill.rating || 0;
                    const skillColor = skillRating >= 8 ? 'green' : skillRating >= 5 ? 'yellow' : 'red';
                    return `
                        <div class="flex items-center justify-between">
                            <span class="text-gray-300 text-sm capitalize flex-1">${skill.name}</span>
                            <div class="flex items-center space-x-2 flex-1">
                                <div class="flex-1 bg-black/50 rounded-full h-2 overflow-hidden">
                                    <div class="bg-gradient-to-r from-${skillColor}-500 to-${skillColor}-400 h-full rounded-full transition-all duration-500" style="width: ${(skillRating / 10) * 100}%"></div>
                                </div>
                                <span class="text-${skillColor}-400 text-xs font-medium w-8 text-right">${skillRating}/10</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        container.appendChild(categoryDiv);
    });
}

function displaySkillRatings(skillRatings) {
    const matchedContainer = document.getElementById('matchedKeywords');
    const missingContainer = document.getElementById('missingKeywords');
    
    if (!matchedContainer || !missingContainer) {
        console.error('Skill rating containers not found');
        return;
    }
    
    matchedContainer.innerHTML = '';
    missingContainer.innerHTML = '';

    if (!skillRatings || skillRatings.length === 0) {
        matchedContainer.innerHTML = '<p class="text-gray-400 text-sm">No skills detected</p>';
        return;
    }

    skillRatings.forEach((skill, index) => {
        if (!skill || !skill.name) {
            console.warn('Invalid skill object:', skill);
            return;
        }

        const skillCard = document.createElement('div');
        skillCard.className = 'result-card bg-black/30 rounded-lg p-4 border border-white/10 mb-3';
        skillCard.style.animationDelay = `${index * 0.1}s`;

        const rating = skill.rating || 0;
        const ratingColor = rating >= 8 ? 'green' : rating >= 5 ? 'yellow' : 'red';
        const ratingWidth = Math.min(100, (rating / 10) * 100);
        const confidence = skill.confidence || 0;
        const frequency = skill.frequency || 0;
        const category = skill.category || 'Unknown';

        skillCard.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <div>
                    <h4 class="font-semibold text-white capitalize">${skill.name}</h4>
                    <p class="text-xs text-gray-400">${category}</p>
                </div>
                <div class="text-right">
                    <div class="text-2xl font-bold text-${ratingColor}-400">${rating}/10</div>
                    <div class="text-xs text-gray-400">${confidence}% confidence</div>
                </div>
            </div>
            <div class="w-full bg-black/30 rounded-full h-2 overflow-hidden">
                <div class="bg-gradient-to-r from-${ratingColor}-500 to-${ratingColor}-400 h-full rounded-full transition-all duration-1000 ease-out" style="width: ${ratingWidth}%"></div>
            </div>
            <div class="mt-2 text-xs text-gray-400">
                Found ${frequency} time${frequency !== 1 ? 's' : ''} in resume
            </div>
        `;

        matchedContainer.appendChild(skillCard);
    });
}

function displayKeywords(elementId, keywords, type) {
    const container = document.getElementById(elementId);
    container.innerHTML = '';

    if (keywords.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm">No keywords found</p>';
        return;
    }

    keywords.slice(0, 20).forEach(keyword => {
        const tag = document.createElement('span');
        tag.className = `keyword-tag ${type}`;
        tag.textContent = keyword;
        container.appendChild(tag);
    });
}

function displaySuggestions(suggestions) {
    const container = document.getElementById('suggestions');
    container.innerHTML = '';

    suggestions.forEach((suggestion, index) => {
        const suggestionCard = document.createElement('div');
        suggestionCard.className = 'result-card bg-black/30 rounded-lg p-4 border border-white/10';
        suggestionCard.style.animationDelay = `${index * 0.1}s`;

        const priorityColor = {
            high: 'text-red-400 border-red-400/30',
            medium: 'text-yellow-400 border-yellow-400/30',
            low: 'text-green-400 border-green-400/30'
        };

        suggestionCard.innerHTML = `
            <div class="flex items-start">
                <div class="flex-shrink-0 w-8 h-8 rounded-full bg-${suggestion.priority === 'high' ? 'red' : suggestion.priority === 'medium' ? 'yellow' : 'green'}-500/20 flex items-center justify-center mr-3">
                    <svg class="w-4 h-4 text-${suggestion.priority === 'high' ? 'red' : suggestion.priority === 'medium' ? 'yellow' : 'green'}-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <h4 class="font-semibold text-white mb-1">${suggestion.title}</h4>
                    <p class="text-gray-300 text-sm mb-2">${suggestion.description}</p>
                    <p class="text-gray-400 text-xs italic">${suggestion.action}</p>
                </div>
            </div>
        `;

        container.appendChild(suggestionCard);
    });
}

function animateResults() {
    // Animate score cards
    const scoreCards = document.querySelectorAll('#resultsSection > div:first-child .grid > div');
    scoreCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('score-pop');
        }, index * 200);
    });

    // Animate result cards
    setTimeout(() => {
        document.querySelectorAll('.result-card').forEach(card => {
            card.classList.add('show');
        });
    }, 500);
}

// Utility functions
function showToast(message, type = 'info') {
    toastMessage.textContent = message;
    
    // Update icon based on type
    const icons = {
        success: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>',
        error: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>',
        info: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
    };
    
    toastIcon.innerHTML = icons[type] || icons.info;
    
    // Update color based on type
    const colors = {
        success: 'text-green-400',
        error: 'text-red-400',
        info: 'text-blue-400'
    };
    
    toastIcon.className = `w-5 h-5 mr-3 ${colors[type] || colors.info}`;
    
    // Show toast
    toast.classList.remove('translate-x-full');
    toast.classList.add('translate-x-0');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('translate-x-0');
        toast.classList.add('translate-x-full');
    }, 3000);
}

function createParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

function downloadReport() {
    if (!analysisResults) {
        showToast('No analysis results to download', 'error');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(20);
    doc.text('Resume Analysis Report', 20, 20);

    // Add scores
    doc.setFontSize(12);
    doc.text(`ATS Score: ${analysisResults.atsScore}%`, 20, 40);
    doc.text(`Job Match: ${analysisResults.jobMatchPercentage}%`, 20, 50);
    doc.text(`Keywords Matched: ${analysisResults.matchedKeywords.length}/${analysisResults.totalKeywords}`, 20, 60);

    // Add matched keywords
    doc.text('Matched Keywords:', 20, 80);
    let yPosition = 90;
    analysisResults.matchedKeywords.slice(0, 10).forEach(keyword => {
        doc.text(`• ${keyword}`, 30, yPosition);
        yPosition += 10;
    });

    // Add missing keywords
    doc.text('Missing Keywords:', 20, yPosition + 10);
    yPosition += 20;
    analysisResults.missingKeywords.slice(0, 10).forEach(keyword => {
        doc.text(`• ${keyword}`, 30, yPosition);
        yPosition += 10;
    });

    // Save the PDF
    doc.save('resume-analysis-report.pdf');
    showToast('Report downloaded successfully!', 'success');
}

function shareResults() {
    if (!analysisResults) {
        showToast('No analysis results to share', 'error');
        return;
    }

    const shareText = `My resume scored ${analysisResults.atsScore}% on ATS analysis with ${analysisResults.jobMatchPercentage}% job match!`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Resume Analysis Results',
            text: shareText
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showToast('Results copied to clipboard!', 'success');
        });
    }
}

function resetAnalysis() {
    // Reset variables
    resumeText = '';
    jobDescriptionText = '';
    analysisResults = null;
    analysisMode = 'jd';

    // Reset UI
    resumePreview.classList.add('hidden');
    resumeFile.value = '';
    jobDescription.value = '';
    charCount.textContent = '0 characters';
    analyzeBtn.disabled = true;
    
    // Reset standalone button
    const standaloneBtn = document.getElementById('standaloneAnalyzeBtn');
    if (standaloneBtn) {
        standaloneBtn.disabled = true;
    }

    // Reset labels to default
    document.getElementById('scoreLabel').textContent = 'ATS Score';
    document.getElementById('matchLabel').textContent = 'Job Match';
    document.getElementById('keywordsLabel').textContent = 'Keywords Matched';

    // Reset all sections visibility
    document.getElementById('matchedKeywordsSection').style.display = 'block';
    document.getElementById('missingKeywordsSection').style.display = 'block';
    document.getElementById('skillsBreakdownSection').style.display = 'block';

    // Clear all dynamic content
    document.getElementById('specificSkillsList').innerHTML = '';
    document.getElementById('skillsBreakdown').innerHTML = '';
    document.getElementById('matchedKeywords').innerHTML = '';
    document.getElementById('missingKeywords').innerHTML = '';

    // Show upload section, hide results
    resultsSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');

    showToast('Ready for new analysis', 'info');
}
