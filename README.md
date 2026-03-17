# AI Resume Analyzer

A modern, AI-powered resume analysis tool that helps job seekers optimize their resumes for ATS (Applicant Tracking Systems) and improve job matching. Built with pure HTML, CSS, and JavaScript - no backend required!

## 🚀 Features

### Core Functionality
- **Multi-format Resume Upload**: Support for PDF, DOCX, and TXT files
- **Job Description Input**: Paste or upload job descriptions for analysis
- **ATS Score Calculation**: Comprehensive scoring based on keyword matching, structure, and formatting
- **Keyword Analysis**: Identify matched and missing keywords compared to job requirements
- **AI-Powered Suggestions**: Actionable recommendations to improve your resume
- **Visual Dashboard**: Beautiful, animated results display with progress bars and charts

### Advanced Features
- **Real-time File Parsing**: Extract text from PDF and DOCX files using PDF.js and Mammoth.js
- **Smart Keyword Extraction**: Intelligent identification of relevant skills and qualifications
- **Section Analysis**: Evaluate resume structure (contact, experience, education, skills)
- **Download Reports**: Export analysis results as PDF
- **Share Results**: Easy sharing of analysis outcomes
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

## 🎨 Design & UX

- **Futuristic UI**: Modern glassmorphism design with gradient backgrounds
- **Smooth Animations**: Engaging micro-interactions and transitions
- **Dark Theme**: Easy on the eyes professional dark mode
- **Accessibility**: WCAG compliant with proper focus states and semantic HTML
- **Performance**: Optimized for fast loading (<300KB total)

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Libraries**: 
  - PDF.js (PDF parsing)
  - Mammoth.js (DOCX parsing)
  - jsPDF (PDF generation)
  - Tailwind CSS (utility-first styling)
- **No Backend**: Everything runs client-side
- **No Database**: Static files only

## 📁 Project Structure

```
resume-analyzer/
├── index.html          # Main application page
├── style.css           # Custom styles and animations
├── script.js           # Main application logic
├── Makefile           # Build and deployment automation
├── README.md          # This file
└── assets/            # Static assets (auto-created)
```

## 🚀 Quick Start

### Option 1: Development Server
```bash
# Clone or download the project
# Navigate to the project directory
make dev
```

### Option 2: Direct Open
Simply open `index.html` in your web browser - no server required!

## 🔧 Build & Deployment

### Build for Production
```bash
make build
```
This will:
- Minify CSS and JavaScript
- Optimize files for production
- Create deployment-ready files in `deploy/` directory

### Deploy to Hostinger
```bash
make deploy
```

#### Manual Deployment Steps:
1. Run `make build` to create optimized files
2. Connect to your Hostinger account
3. Navigate to File Manager → public_html
4. Upload all files from the `deploy/` directory
5. Ensure `index.html` is in the root directory

### Development Commands
```bash
make dev        # Start development server
make serve      # Serve built files
make test       # Run validation tests
make clean      # Clean build artifacts
make help       # Show all available commands
```

## 📊 How It Works

### 1. Resume Analysis
- **File Processing**: Extracts text from uploaded resume files
- **Structure Detection**: Identifies key sections (contact, experience, education, skills)
- **Content Analysis**: Evaluates content quality and completeness

### 2. Job Matching
- **Keyword Extraction**: Identifies important keywords from job descriptions
- **Semantic Matching**: Compares resume content against job requirements
- **Relevance Scoring**: Calculates match percentage based on multiple factors

### 3. ATS Optimization
- **Format Compliance**: Checks ATS-friendly formatting
- **Keyword Density**: Ensures optimal keyword usage
- **Section Completeness**: Verifies all necessary sections are present

### 4. AI Suggestions
- **Missing Keywords**: Identifies important keywords to add
- **Content Gaps**: Suggests areas for improvement
- **Formatting Tips**: Provides ATS optimization recommendations

## 🎯 ATS Scoring Algorithm

The ATS score is calculated based on:
- **Keyword Matching (40%)**: Presence of job-relevant keywords
- **Section Structure (20%)**: Complete resume sections
- **Content Length (20%)**: Appropriate amount of content
- **Formatting (20%)**: ATS-friendly structure and readability

## 🔍 Supported File Formats

### Resume Files
- **PDF**: Full text extraction with layout preservation
- **DOCX**: Microsoft Word document parsing
- **TXT**: Plain text files

### Job Description Files
- **TXT**: Plain text job descriptions
- **PDF**: PDF job postings
- **DOCX**: Word document job descriptions

## 🌐 Browser Compatibility

- **Chrome/Chromium**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support
- **Mobile Browsers**: Full support

## 🔒 Security Features

- **Client-side Processing**: No data sent to external servers
- **File Type Validation**: Only allowed file types accepted
- **Size Limits**: 5MB maximum file size
- **Input Sanitization**: Protection against XSS attacks

## 📱 Mobile Optimization

- **Responsive Design**: Adapts to all screen sizes
- **Touch-friendly**: Optimized for mobile interactions
- **Performance**: Fast loading on mobile networks
- **Accessibility**: Screen reader compatible

## 🎨 Customization

### Colors and Themes
Edit `style.css` to customize:
- Gradient colors
- Animation speeds
- Typography
- Layout spacing

### Analysis Logic
Modify `script.js` to adjust:
- ATS scoring weights
- Keyword extraction rules
- Suggestion algorithms
- UI behavior

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with `make test`
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

### Common Issues
- **File not uploading**: Check file format and size (max 5MB)
- **Analysis not working**: Ensure JavaScript is enabled
- **PDF parsing fails**: Try saving PDF as text first

### Troubleshooting
1. Clear browser cache
2. Check browser console for errors
3. Ensure all files are in the same directory
4. Test with different file formats

## 🚀 Future Enhancements

- [ ] OpenAI API integration for advanced AI analysis
- [ ] Resume templates and formatting suggestions
- [ ] Multiple resume comparison
- [ ] Industry-specific keyword databases
- [ ] Integration with job boards
- [ ] Resume builder functionality
- [ ] Export to multiple formats
- [ ] Advanced analytics dashboard

## 📞 Contact

For support or questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the documentation

---

**Built with ❤️ for job seekers worldwide**
