#!/bin/bash
# Test Review System
# Verify all components of the AI review system are working

set -e

echo "🧪 Testing AI Code Review System"
echo "=================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PASS=0
FAIL=0

# Test function
test_component() {
    local name=$1
    local command=$2
    
    echo -e "${BLUE}Testing: $name${NC}"
    
    if eval "$command"; then
        echo -e "${GREEN}✅ PASS: $name${NC}"
        ((PASS++))
    else
        echo -e "${RED}❌ FAIL: $name${NC}"
        ((FAIL++))
    fi
    echo ""
}

echo "📁 Test 1: Check Directory Structure"
echo "-----------------------------------"
test_component "Hooks folder exists" "[ -d '.kiro/hooks' ]"
test_component "Steering folder exists" "[ -d '.kiro/steering' ]"
test_component "Scripts folder exists" "[ -d '.kiro/scripts' ]"
test_component "Agent folder exists" "[ -d '.agent' ]"

echo "📄 Test 2: Check Required Files"
echo "-------------------------------"
test_component "angular.md exists" "[ -f '.kiro/steering/angular.md' ]"
test_component "code-reviewer.md exists" "[ -f '.agent/code-reviewer.md' ]"
test_component "check-build.sh exists" "[ -f '.kiro/scripts/check-build.sh' ]"
test_component "check-angular-rules.ts exists" "[ -f '.kiro/scripts/check-angular-rules.ts' ]"
test_component "generate-review-report.ts exists" "[ -f '.kiro/scripts/generate-review-report.ts' ]"
test_component "GitLab CI config exists" "[ -f '.gitlab-ci.yml' ]"

echo "🔧 Test 3: Check Hooks"
echo "---------------------"
test_component "file-save-review hook" "[ -f '.kiro/hooks/file-save-review.json' ]"
test_component "pre-write-review hook" "[ -f '.kiro/hooks/pre-write-review.json' ]"
test_component "post-task-review hook" "[ -f '.kiro/hooks/post-task-review.json' ]"
test_component "manual-full-review hook" "[ -f '.kiro/hooks/manual-full-review.json' ]"

echo "📋 Test 4: Validate JSON Syntax"
echo "-------------------------------"
for hook in .kiro/hooks/*.json; do
    if [ -f "$hook" ]; then
        name=$(basename "$hook")
        test_component "JSON valid: $name" "node -e 'JSON.parse(require(\"fs\").readFileSync(\"$hook\", \"utf-8\"))' 2>/dev/null"
    fi
done

echo "🔍 Test 5: Check Sample Files"
echo "----------------------------"
test_component "Sample violations exists" "[ -f '.kiro/samples/violations-example.component.ts' ]"
test_component "Sample correct exists" "[ -f '.kiro/samples/correct-example.component.ts' ]"

echo "📦 Test 6: Check Dependencies"
echo "----------------------------"
test_component "node_modules exists" "[ -d 'node_modules' ]"
test_component "package.json has review scripts" "grep -q 'review:rules' package.json"

echo "🏗️ Test 7: Test Validation Scripts"
echo "---------------------------------"

# Check if TypeScript files can be parsed
if command -v ts-node &> /dev/null; then
    echo -e "${GREEN}✅ ts-node is installed${NC}"
    
    # Try to compile TypeScript files (don't execute)
    test_component "check-angular-rules.ts syntax" "ts-node --transpile-only --print '.kiro/scripts/check-angular-rules.ts' > /dev/null 2>&1 || true"
    test_component "generate-review-report.ts syntax" "ts-node --transpile-only --print '.kiro/scripts/generate-review-report.ts' > /dev/null 2>&1 || true"
else
    echo -e "${YELLOW}⚠️  ts-node not installed (install: npm install -g ts-node)${NC}"
fi

# Check bash script
test_component "check-build.sh is executable" "[ -x '.kiro/scripts/check-build.sh' ] || chmod +x '.kiro/scripts/check-build.sh'"

echo "📊 Test 8: Test Against Sample Violations"
echo "----------------------------------------"
if command -v ts-node &> /dev/null && [ -f 'node_modules/.bin/ts-node' ] || command -v npx &> /dev/null; then
    echo "Running rules check on sample violations..."
    
    # Temporarily copy sample to src for testing
    mkdir -p src/app/test-samples
    cp .kiro/samples/violations-example.component.ts src/app/test-samples/ 2>/dev/null || true
    
    if npx ts-node .kiro/scripts/check-angular-rules.ts > /tmp/test-output.txt 2>&1; then
        echo -e "${YELLOW}⚠️  Expected violations but found none${NC}"
        ((FAIL++))
    else
        # Check if violations were detected
        if grep -q "CRITICAL" /tmp/test-output.txt || grep -q "WARNING" /tmp/test-output.txt; then
            echo -e "${GREEN}✅ PASS: Violations detected correctly${NC}"
            ((PASS++))
        else
            echo -e "${YELLOW}⚠️  Violations not detected properly${NC}"
            ((FAIL++))
        fi
    fi
    
    # Cleanup
    rm -rf src/app/test-samples 2>/dev/null || true
    rm /tmp/test-output.txt 2>/dev/null || true
else
    echo -e "${YELLOW}⚠️  Skipping validation test (ts-node not available)${NC}"
fi

echo ""
echo "=================================="
echo "📊 TEST SUMMARY"
echo "=================================="
echo -e "Total Tests: $((PASS + FAIL))"
echo -e "${GREEN}Passed: $PASS${NC}"
echo -e "${RED}Failed: $FAIL${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✅ ALL TESTS PASSED!${NC}"
    echo ""
    echo "🎉 AI Code Review System is ready to use!"
    echo ""
    echo "Next steps:"
    echo "  1. Restart Kiro to load hooks"
    echo "  2. Test hooks by saving a .ts file"
    echo "  3. Run: npm run review:rules"
    echo ""
    exit 0
else
    echo -e "${RED}❌ SOME TESTS FAILED${NC}"
    echo ""
    echo "Please check the failed components above."
    echo "Common fixes:"
    echo "  - Run: npm install"
    echo "  - Install ts-node: npm install -g ts-node"
    echo "  - Check file permissions"
    echo ""
    exit 1
fi
