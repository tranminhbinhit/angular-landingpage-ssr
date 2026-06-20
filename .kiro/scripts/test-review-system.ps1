# Test Review System - PowerShell Version
# Verify all components of the AI review system are working

Write-Host "🧪 Testing AI Code Review System" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

$PASS = 0
$FAIL = 0

# Test function
function Test-Component {
    param(
        [string]$Name,
        [scriptblock]$Test
    )
    
    Write-Host "Testing: $Name" -ForegroundColor Blue
    
    try {
        $result = & $Test
        if ($result) {
            Write-Host "✅ PASS: $Name" -ForegroundColor Green
            $script:PASS++
        } else {
            Write-Host "❌ FAIL: $Name" -ForegroundColor Red
            $script:FAIL++
        }
    } catch {
        Write-Host "❌ FAIL: $Name - $_" -ForegroundColor Red
        $script:FAIL++
    }
    Write-Host ""
}

Write-Host "📁 Test 1: Check Directory Structure" -ForegroundColor Yellow
Write-Host "-----------------------------------" -ForegroundColor Yellow

Test-Component "Hooks folder exists" {
    Test-Path ".kiro/hooks"
}

Test-Component "Steering folder exists" {
    Test-Path ".kiro/steering"
}

Test-Component "Scripts folder exists" {
    Test-Path ".kiro/scripts"
}

Test-Component "Agent folder exists" {
    Test-Path ".agent"
}

Write-Host "📄 Test 2: Check Required Files" -ForegroundColor Yellow
Write-Host "-------------------------------" -ForegroundColor Yellow

Test-Component "angular.md exists" {
    Test-Path ".kiro/steering/angular.md"
}

Test-Component "code-reviewer.md exists" {
    Test-Path ".agent/code-reviewer.md"
}

Test-Component "check-build.sh exists" {
    Test-Path ".kiro/scripts/check-build.sh"
}

Test-Component "check-angular-rules.ts exists" {
    Test-Path ".kiro/scripts/check-angular-rules.ts"
}

Test-Component "generate-review-report.ts exists" {
    Test-Path ".kiro/scripts/generate-review-report.ts"
}

Test-Component "GitLab CI config exists" {
    Test-Path ".gitlab-ci.yml"
}

Write-Host "🔧 Test 3: Check Hooks" -ForegroundColor Yellow
Write-Host "---------------------" -ForegroundColor Yellow

Test-Component "file-save-review hook" {
    Test-Path ".kiro/hooks/file-save-review.json"
}

Test-Component "pre-write-review hook" {
    Test-Path ".kiro/hooks/pre-write-review.json"
}

Test-Component "post-task-review hook" {
    Test-Path ".kiro/hooks/post-task-review.json"
}

Test-Component "manual-full-review hook" {
    Test-Path ".kiro/hooks/manual-full-review.json"
}

Write-Host "📋 Test 4: Validate JSON Syntax" -ForegroundColor Yellow
Write-Host "-------------------------------" -ForegroundColor Yellow

Get-ChildItem ".kiro/hooks/*.json" | ForEach-Object {
    Test-Component "JSON valid: $($_.Name)" {
        try {
            $json = Get-Content $_.FullName -Raw | ConvertFrom-Json
            $true
        } catch {
            $false
        }
    }
}

Write-Host "🔍 Test 5: Check Sample Files" -ForegroundColor Yellow
Write-Host "----------------------------" -ForegroundColor Yellow

Test-Component "Sample violations exists" {
    Test-Path ".kiro/samples/violations-example.component.ts"
}

Test-Component "Sample correct exists" {
    Test-Path ".kiro/samples/correct-example.component.ts"
}

Write-Host "📦 Test 6: Check Dependencies" -ForegroundColor Yellow
Write-Host "----------------------------" -ForegroundColor Yellow

Test-Component "node_modules exists" {
    Test-Path "node_modules"
}

Test-Component "package.json has review scripts" {
    $packageJson = Get-Content "package.json" -Raw
    $packageJson -match "review:rules"
}

Write-Host "🏗️ Test 7: Check npm Scripts" -ForegroundColor Yellow
Write-Host "---------------------------------" -ForegroundColor Yellow

Test-Component "review:build script exists" {
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    $null -ne $packageJson.scripts.'review:build'
}

Test-Component "review:rules script exists" {
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    $null -ne $packageJson.scripts.'review:rules'
}

Test-Component "review:report script exists" {
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    $null -ne $packageJson.scripts.'review:report'
}

Test-Component "review:full script exists" {
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    $null -ne $packageJson.scripts.'review:full'
}

Write-Host "📚 Test 8: Check Documentation" -ForegroundColor Yellow
Write-Host "----------------------------" -ForegroundColor Yellow

$docs = @(
    "INDEX.md",
    "README_AI_REVIEW.md",
    "QUICK_START_REVIEW.md",
    "AI_REVIEW_SYSTEM_COMPLETE.md",
    ".kiro/README.md"
)

foreach ($doc in $docs) {
    Test-Component "$doc exists" {
        Test-Path $doc
    }
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "📊 TEST SUMMARY" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Total Tests: $($PASS + $FAIL)"
Write-Host "Passed: $PASS" -ForegroundColor Green
Write-Host "Failed: $FAIL" -ForegroundColor Red
Write-Host ""

if ($FAIL -eq 0) {
    Write-Host "✅ ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 AI Code Review System is ready to use!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "  1. Restart Kiro to load hooks"
    Write-Host "  2. Test hooks by saving a .ts file"
    Write-Host "  3. Run: npm run review:rules"
    Write-Host ""
    exit 0
} else {
    Write-Host "❌ SOME TESTS FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please check the failed components above."
    Write-Host "Common fixes:"
    Write-Host "  - Run: npm install"
    Write-Host "  - Install ts-node: npm install -g ts-node"
    Write-Host "  - Check file permissions"
    Write-Host ""
    exit 1
}
