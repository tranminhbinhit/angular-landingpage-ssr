#!/bin/bash
# Angular Build Checker Script
# Validates that the project builds successfully

set -e  # Exit on error

echo "🔨 Starting Angular Build Check..."
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Create log directory if not exists
mkdir -p .kiro/logs

LOG_FILE=".kiro/logs/build-$(date +%Y%m%d-%H%M%S).log"

echo "📝 Log file: $LOG_FILE"
echo ""

# Step 1: Check dependencies
echo "📦 Checking dependencies..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️  node_modules not found. Running npm install...${NC}"
    npm install 2>&1 | tee -a "$LOG_FILE"
fi

# Step 2: Build main application
echo ""
echo "🏗️  Building main application..."
if npm run build 2>&1 | tee -a "$LOG_FILE"; then
    echo -e "${GREEN}✅ Main application build successful!${NC}"
    BUILD_MAIN_SUCCESS=true
else
    echo -e "${RED}❌ Main application build failed!${NC}"
    BUILD_MAIN_SUCCESS=false
fi

# Step 3: Build library (if exists)
echo ""
if [ -d "projects/byn-landing-page" ]; then
    echo "📚 Building library: byn-landing-page..."
    if ng build byn-landing-page 2>&1 | tee -a "$LOG_FILE"; then
        echo -e "${GREEN}✅ Library build successful!${NC}"
        BUILD_LIB_SUCCESS=true
    else
        echo -e "${RED}❌ Library build failed!${NC}"
        BUILD_LIB_SUCCESS=false
    fi
else
    BUILD_LIB_SUCCESS=true  # No library to build
fi

# Step 4: Summary
echo ""
echo "=================================="
echo "📊 Build Summary"
echo "=================================="

if [ "$BUILD_MAIN_SUCCESS" = true ] && [ "$BUILD_LIB_SUCCESS" = true ]; then
    echo -e "${GREEN}✅ ALL BUILDS PASSED${NC}"
    echo ""
    echo "Build artifacts:"
    if [ -d "dist" ]; then
        du -sh dist/*
    fi
    echo ""
    echo "📝 Full log: $LOG_FILE"
    exit 0
else
    echo -e "${RED}❌ BUILD FAILED${NC}"
    echo ""
    echo "Failed components:"
    [ "$BUILD_MAIN_SUCCESS" = false ] && echo "  - Main application"
    [ "$BUILD_LIB_SUCCESS" = false ] && echo "  - Library: byn-landing-page"
    echo ""
    echo "📝 Check log for details: $LOG_FILE"
    echo ""
    echo "Common fixes:"
    echo "  1. Run: npm install"
    echo "  2. Check TypeScript errors in log"
    echo "  3. Verify Angular version compatibility"
    exit 1
fi
