/**
 * Generate Review Report
 * Creates a comprehensive markdown report from validation results
 */

import { writeFileSync } from 'fs';
import { validateAngularRules } from './check-angular-rules';

interface ReportConfig {
  branch?: string;
  outputFile?: string;
  includePassedChecks?: boolean;
}

/**
 * Generate markdown review report
 */
export function generateReviewReport(config: ReportConfig = {}): string {
  const {
    branch = 'current',
    outputFile = 'review-report.md',
    includePassedChecks = false
  } = config;
  
  const timestamp = new Date().toISOString();
  const result = validateAngularRules();
  
  // Group violations by file
  const violationsByFile = new Map<string, typeof result.violations>();
  result.violations.forEach(v => {
    if (!violationsByFile.has(v.file)) {
      violationsByFile.set(v.file, []);
    }
    violationsByFile.get(v.file)!.push(v);
  });
  
  // Build report
  let report = '';
  
  // Header
  report += '# 🔍 Code Review Report\n\n';
  report += `**Branch:** ${branch}\n`;
  report += `**Date:** ${timestamp}\n`;
  report += `**Files Checked:** ${violationsByFile.size}\n`;
  report += `**Reviewer:** AI Agent (Kiro)\n\n`;
  report += '---\n\n';
  
  // Executive Summary
  report += '## 📊 Executive Summary\n\n';
  
  const hasBlockingIssues = result.summary.critical > 0;
  
  if (hasBlockingIssues) {
    report += '### ⛔ **DO NOT MERGE**\n\n';
    report += `Found **${result.summary.critical} critical issue(s)** that must be fixed before merging.\n\n`;
  } else if (result.summary.warning > 0) {
    report += '### ⚠️ **MERGE WITH CAUTION**\n\n';
    report += `No critical issues, but found **${result.summary.warning} warning(s)** that should be addressed.\n\n`;
  } else {
    report += '### ✅ **APPROVED**\n\n';
    report += 'No issues found. Code meets Angular 21 standards.\n\n';
  }
  
  // Summary table
  report += '| Severity | Count | Status |\n';
  report += '|----------|-------|--------|\n';
  report += `| 🔴 Critical | ${result.summary.critical} | ${result.summary.critical === 0 ? '✅ Pass' : '❌ Fail'} |\n`;
  report += `| 🟡 Warning | ${result.summary.warning} | ${result.summary.warning === 0 ? '✅ Pass' : '⚠️ Review'} |\n`;
  report += `| 🔵 Info | ${result.summary.info} | ℹ️ Optional |\n\n`;
  
  // Critical Issues Section
  const criticalViolations = result.violations.filter(v => v.severity === 'critical');
  if (criticalViolations.length > 0) {
    report += '---\n\n';
    report += `## ❌ Critical Issues (${criticalViolations.length})\n\n`;
    report += '**These MUST be fixed before merging.**\n\n';
    
    criticalViolations.forEach((v, index) => {
      report += `### ${index + 1}. ${v.rule}\n\n`;
      report += `**Location:** \`${v.file}:${v.line}:${v.column}\`\n\n`;
      report += `**Issue:** ${v.message}\n\n`;
      report += `**Fix:**\n\`\`\`typescript\n${v.suggestion}\n\`\`\`\n\n`;
    });
  }
  
  // Warnings Section
  const warningViolations = result.violations.filter(v => v.severity === 'warning');
  if (warningViolations.length > 0) {
    report += '---\n\n';
    report += `## ⚠️ Warnings (${warningViolations.length})\n\n`;
    report += '**These should be addressed but won\'t block merge.**\n\n';
    
    // Group warnings by rule
    const warningsByRule = new Map<string, typeof warningViolations>();
    warningViolations.forEach(v => {
      if (!warningsByRule.has(v.rule)) {
        warningsByRule.set(v.rule, []);
      }
      warningsByRule.get(v.rule)!.push(v);
    });
    
    warningsByRule.forEach((violations, rule) => {
      report += `### ${rule} (${violations.length} occurrence${violations.length > 1 ? 's' : ''})\n\n`;
      violations.forEach(v => {
        report += `- **\`${v.file}:${v.line}\`**\n`;
        report += `  ${v.message}\n`;
        report += `  _Suggestion: ${v.suggestion}_\n\n`;
      });
    });
  }
  
  // Info Section
  const infoViolations = result.violations.filter(v => v.severity === 'info');
  if (infoViolations.length > 0) {
    report += '---\n\n';
    report += `## 💡 Suggestions (${infoViolations.length})\n\n`;
    report += '**Optional improvements for code quality.**\n\n';
    
    infoViolations.forEach((v, index) => {
      report += `${index + 1}. **${v.file}:${v.line}**\n`;
      report += `   ${v.message}\n\n`;
    });
  }
  
  // Passed Checks (if enabled)
  if (includePassedChecks) {
    report += '---\n\n';
    report += '## ✅ Passed Checks\n\n';
    
    const allRules = [
      'Standalone Components',
      'inject() Function Usage',
      'Signals for Local State',
      'OnPush Change Detection',
      'Signal Inputs/Outputs',
      'RxJS Cleanup',
      'No HttpClient in Components',
      'Type Safety',
      'Control Flow Syntax',
      'Naming Conventions',
      'SSR Safety'
    ];
    
    const violatedRules = new Set(result.violations.map(v => v.rule));
    const passedRules = allRules.filter(rule => !violatedRules.has(rule));
    
    if (passedRules.length > 0) {
      passedRules.forEach(rule => {
        report += `- ✅ ${rule}\n`;
      });
    } else {
      report += '_No rules passed without violations._\n';
    }
    report += '\n';
  }
  
  // Files Affected
  report += '---\n\n';
  report += '## 📁 Files Affected\n\n';
  
  if (violationsByFile.size === 0) {
    report += '_No files with issues._\n\n';
  } else {
    violationsByFile.forEach((violations, file) => {
      const criticalCount = violations.filter(v => v.severity === 'critical').length;
      const warningCount = violations.filter(v => v.severity === 'warning').length;
      const infoCount = violations.filter(v => v.severity === 'info').length;
      
      report += `### \`${file}\`\n\n`;
      report += `- 🔴 Critical: ${criticalCount}\n`;
      report += `- 🟡 Warning: ${warningCount}\n`;
      report += `- 🔵 Info: ${infoCount}\n\n`;
    });
  }
  
  // Next Steps
  report += '---\n\n';
  report += '## 🎯 Next Steps\n\n';
  
  if (result.summary.critical > 0) {
    report += '1. ❌ **Fix all critical issues** listed above\n';
    report += '2. 🔄 Re-run validation: `npm run check:rules`\n';
    report += '3. 🏗️ Ensure build passes: `npm run build`\n';
    report += '4. 🧪 Run tests: `npm run test`\n';
    report += '5. ✅ Request review again\n\n';
  } else if (result.summary.warning > 0) {
    report += '1. ⚠️ Review warnings and address if possible\n';
    report += '2. 🏗️ Verify build: `npm run build`\n';
    report += '3. 🧪 Run tests: `npm run test`\n';
    report += '4. ✅ Proceed with merge if warnings are acceptable\n\n';
  } else {
    report += '1. ✅ Code quality check passed\n';
    report += '2. 🏗️ Final build verification: `npm run build`\n';
    report += '3. 🧪 Run full test suite: `npm run test`\n';
    report += '4. 🚀 Ready to merge\n\n';
  }
  
  // Rules Reference
  report += '---\n\n';
  report += '## 📚 Rules Reference\n\n';
  report += 'For detailed information about Angular 21 coding standards, see:\n\n';
  report += '- [Angular 21 Rules](.kiro/steering/angular.md)\n';
  report += '- [Code Reviewer Agent](.agent/code-reviewer.md)\n\n';
  
  // Footer
  report += '---\n\n';
  report += '_Generated by Kiro AI Code Reviewer_\n';
  report += `_Last Updated: ${timestamp}_\n`;
  
  // Write to file
  try {
    writeFileSync(outputFile, report, 'utf-8');
    console.log(`\n✅ Review report generated: ${outputFile}`);
  } catch (error) {
    console.error(`\n❌ Failed to write report: ${error}`);
  }
  
  return report;
}

/**
 * CLI entry point
 */
if (require.main === module) {
  console.log('📝 Generating Code Review Report...\n');
  
  // Parse CLI arguments
  const args = process.argv.slice(2);
  const branchArg = args.find(arg => arg.startsWith('--branch='));
  const outputArg = args.find(arg => arg.startsWith('--output='));
  const verboseArg = args.includes('--verbose');
  
  const config: ReportConfig = {
    branch: branchArg ? branchArg.split('=')[1] : 'current',
    outputFile: outputArg ? outputArg.split('=')[1] : 'review-report.md',
    includePassedChecks: verboseArg
  };
  
  const report = generateReviewReport(config);
  
  // Also print summary to console
  console.log('\n' + '='.repeat(60));
  console.log('📊 REVIEW SUMMARY');
  console.log('='.repeat(60) + '\n');
  
  const result = validateAngularRules();
  
  if (result.summary.critical > 0) {
    console.log('❌ Status: BLOCKED');
    console.log(`   ${result.summary.critical} critical issue(s) must be fixed\n`);
  } else if (result.summary.warning > 0) {
    console.log('⚠️  Status: WARNING');
    console.log(`   ${result.summary.warning} warning(s) should be reviewed\n`);
  } else {
    console.log('✅ Status: APPROVED');
    console.log('   No issues found\n');
  }
  
  console.log(`📄 Full report: ${config.outputFile}\n`);
}
