# AI Resume Analyzer - Makefile
# Build and deployment automation

.PHONY: help build dev serve deploy clean test serve kill-port

# Default target
help:
	@echo "AI Resume Analyzer - Build & Deployment"
	@echo ""
	@echo "Available targets:"
	@echo "  build     - Build the project (minify and optimize)"
	@echo "  dev       - Start development server"
	@echo "  serve     - Serve the built files locally"
	@echo "  kill-port - Kill processes on ports 8080-8081"
	@echo "  deploy    - Deploy to Hostinger (copy files to deploy/)"
	@echo "  test      - Run tests and validation"
	@echo "  clean     - Clean build artifacts"
	@echo "  help      - Show this help message"

# Variables
BUILD_DIR = build
DEPLOY_DIR = deploy
SRC_DIR = .

# Node modules check (for minification tools)
NODE_MODULES_CHECK = $(shell [ -d node_modules ] && echo "exists" || echo "missing")

# Build target
build:
	@echo "🏗️  Building AI Resume Analyzer..."
	@mkdir -p $(BUILD_DIR)
	@mkdir -p $(DEPLOY_DIR)
	
	# Copy main files
	@cp index.html $(BUILD_DIR)/
	@cp style.css $(BUILD_DIR)/
	@cp script.js $(BUILD_DIR)/
	
	# Create assets directory
	@mkdir -p $(BUILD_DIR)/assets
	@mkdir -p $(DEPLOY_DIR)/assets
	
	# Minify CSS if tools are available
	@if command -v cleancss >/dev/null 2>&1; then \
		echo "🎨 Minifying CSS..."; \
		cleancss -o $(BUILD_DIR)/style.min.css style.css; \
		mv $(BUILD_DIR)/style.min.css $(BUILD_DIR)/style.css; \
	else \
		echo "⚠️  cleancss not found, copying CSS as-is"; \
	fi
	
	# Minify JS if tools are available
	@if command -v uglifyjs >/dev/null 2>&1; then \
		echo "⚡ Minifying JavaScript..."; \
		uglifyjs script.js -o $(BUILD_DIR)/script.min.js; \
		mv $(BUILD_DIR)/script.min.js $(BUILD_DIR)/script.js; \
	else \
		echo "⚠️  uglifyjs not found, copying JavaScript as-is"; \
	fi
	
	# Create version info
	@echo "📝 Creating version info..."
	@echo "Build Date: $$(date)" > $(BUILD_DIR)/version.txt
	@echo "Git Commit: $$(git rev-parse --short HEAD 2>/dev/null || echo 'N/A')" >> $(BUILD_DIR)/version.txt
	@echo "Version: 1.0.0" >> $(BUILD_DIR)/version.txt
	
	# Copy to deploy directory
	@cp -r $(BUILD_DIR)/* $(DEPLOY_DIR)/
	
	@echo "✅ Build complete!"
	@echo "📁 Build files: $(BUILD_DIR)/"
	@echo "🚀 Deploy files: $(DEPLOY_DIR)/"

# Development server
dev:
	@echo "🚀 Starting development server..."
	@if command -v python3 >/dev/null 2>&1; then \
		echo "🌐 Server running at http://localhost:8080"; \
		echo "📱 Press Ctrl+C to stop"; \
		cd $(SRC_DIR) && python3 -m http.server 8080 2>/dev/null || (echo "🔄 Port 8080 busy, trying 8081..." && cd $(SRC_DIR) && python3 -m http.server 8081 2>/dev/null || (echo "🔄 Port 8081 busy, trying 8082..." && cd $(SRC_DIR) && python3 -m http.server 8082)); \
	elif command -v python >/dev/null 2>&1; then \
		echo "🌐 Server running at http://localhost:8080"; \
		echo "📱 Press Ctrl+C to stop"; \
		cd $(SRC_DIR) && python -m SimpleHTTPServer 8080 2>/dev/null || (echo "🔄 Port 8080 busy, trying 8081..." && cd $(SRC_DIR) && python -m SimpleHTTPServer 8081 2>/dev/null || (echo "🔄 Port 8081 busy, trying 8082..." && cd $(SRC_DIR) && python -m SimpleHTTPServer 8082)); \
	elif command -v node >/dev/null 2>&1; then \
		echo "🌐 Installing http-server..."; \
		npm install -g http-server; \
		echo "🌐 Server running at http://localhost:8080"; \
		echo "📱 Press Ctrl+C to stop"; \
		cd $(SRC_DIR) && http-server -p 8080 -o; \
	else \
		echo "❌ No Python or Node.js found. Please install Python 3 or Node.js."; \
		exit 1; \
	fi

# Serve built files
serve:
	@echo "🚀 Serving built files..."
	@if [ ! -d "$(BUILD_DIR)" ]; then \
		echo "❌ Build directory not found. Run 'make build' first."; \
		exit 1; \
	fi
	@if command -v python3 >/dev/null 2>&1; then \
		echo "🌐 Server running at http://localhost:8081"; \
		echo "📱 Press Ctrl+C to stop"; \
		cd $(BUILD_DIR) && python3 -m http.server 8081; \
	elif command -v python >/dev/null 2>&1; then \
		echo "🌐 Server running at http://localhost:8081"; \
		echo "📱 Press Ctrl+C to stop"; \
		cd $(BUILD_DIR) && python -m SimpleHTTPServer 8081; \
	else \
		echo "❌ Python not found. Please install Python 3."; \
		exit 1; \
	fi

# Kill processes on ports 8080-8081
kill-port:
	@echo "🔧 Killing processes on ports 8080-8081..."
	@if command -v lsof >/dev/null 2>&1; then \
		lsof -ti:8080 | xargs kill -9 2>/dev/null || true; \
		lsof -ti:8081 | xargs kill -9 2>/dev/null || true; \
		echo "✅ Port cleanup completed"; \
	elif command -v netstat >/dev/null 2>&1; then \
		netstat -ano | grep :8080 | awk '{print $$5}' | xargs kill -9 2>/dev/null || true; \
		netstat -ano | grep :8081 | awk '{print $$5}' | xargs kill -9 2>/dev/null || true; \
		echo "✅ Port cleanup completed"; \
	else \
		echo "⚠️  Could not find lsof or netstat to kill ports"; \
		echo "💡 Please manually kill processes on ports 8080-8081"; \
	fi

# Deploy to Hostinger (prepare files)
deploy: build
	@echo "🚀 Preparing for Hostinger deployment..."
	@echo "📁 Files ready in $(DEPLOY_DIR)/"
	@echo ""
	@echo "📋 Deployment Instructions:"
	@echo "1. Connect to your Hostinger account"
	@echo "2. Navigate to File Manager"
	@echo "3. Go to public_html directory"
	@echo "4. Upload all files from $(DEPLOY_DIR)/"
	@echo "5. Ensure index.html is in the root"
	@echo ""
	@echo "📊 Deployment Summary:"
	@echo "   - Total files: $$(find $(DEPLOY_DIR) -type f | wc -l)"
	@echo "   - Total size: $$(du -sh $(DEPLOY_DIR) | cut -f1)"
	@echo "   - Main files: index.html, style.css, script.js"

# Test and validation
test:
	@echo "🧪 Running tests and validation..."
	
	# Check if required files exist
	@echo "📁 Checking required files..."
	@test -f index.html || (echo "❌ index.html not found" && exit 1)
	@test -f style.css || (echo "❌ style.css not found" && exit 1)
	@test -f script.js || (echo "❌ script.js not found" && exit 1)
	@echo "✅ All required files found"
	
	# Validate HTML
	@echo "🔍 Validating HTML..."
	@if command -v html5validator >/dev/null 2>&1; then \
		html5validator index.html; \
	else \
		echo "⚠️  html5validator not found, skipping HTML validation"; \
	fi
	
	# Check CSS syntax
	@echo "🎨 Checking CSS syntax..."
	@if command -v stylelint >/dev/null 2>&1; then \
		stylelint style.css; \
	else \
		echo "⚠️  stylelint not found, skipping CSS validation"; \
	fi
	
	# Check JavaScript syntax
	@echo "⚡ Checking JavaScript syntax..."
	@if command -v eslint >/dev/null 2>&1; then \
		eslint script.js; \
	else \
		echo "⚠️  eslint not found, skipping JavaScript validation"; \
	fi
	
	# Check file sizes
	@echo "📊 Checking file sizes..."
	@echo "   index.html: $$(wc -c < index.html) bytes"
	@echo "   style.css: $$(wc -c < style.css) bytes"
	@echo "   script.js: $$(wc -c < script.js) bytes"
	@total_size=$$(($$(wc -c < index.html) + $$(wc -c < style.css) + $$(wc -c < script.js))); \
	echo "   Total: $$total_size bytes"; \
	if [ $$total_size -gt 307200 ]; then \
		echo "⚠️  Total size exceeds 300KB. Consider optimization."; \
	else \
		echo "✅ File sizes are within limits"; \
	fi
	
	@echo "✅ Tests completed!"

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	@rm -rf $(BUILD_DIR)
	@rm -rf $(DEPLOY_DIR)
	@echo "✅ Clean complete!"

# Install development dependencies (optional)
install-dev:
	@echo "📦 Installing development dependencies..."
	@if command -v npm >/dev/null 2>&1; then \
		npm install -g html5validator stylelint eslint cleancss uglify-js http-server; \
		echo "✅ Development dependencies installed!"; \
	else \
		echo "❌ npm not found. Please install Node.js first."; \
		exit 1; \
	fi

# Project info
info:
	@echo "📊 AI Resume Analyzer Project Info"
	@echo "=================================="
	@echo "Version: 1.0.0"
	@echo "Description: AI-powered resume analysis tool"
	@echo "Technologies: HTML5, CSS3, JavaScript, PDF.js, Mammoth.js"
	@echo ""
	@echo "📁 Project Structure:"
	@echo "   index.html    - Main HTML file"
	@echo "   style.css     - Styles and animations"
	@echo "   script.js     - Main application logic"
	@echo "   Makefile      - Build automation"
	@echo ""
	@echo "🚀 Quick Start:"
	@echo "   make dev      - Start development server"
	@echo "   make build    - Build for production"
	@echo "   make deploy   - Prepare for deployment"
