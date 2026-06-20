/**
 * Angular 21 Rules Validator
 * Validates TypeScript and HTML files against Angular 21 coding standards
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

interface RuleViolation {
  file: string;
  line: number;
  column: number;
  rule: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  suggestion: string;
}

interface ValidationResult {
  violations: RuleViolation[];
  summary: {
    critical: number;
    warning: number;
    info: number;
  };
}

/**
 * Find all TypeScript and HTML files recursively
 */
function findFiles(dir: string, extensions: string[]): string[] {
  let files: string[] = [];
  
  try {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Skip node_modules, dist, .angular
        if (['node_modules', 'dist', '.angular', '.git'].includes(item)) {
          continue;
        }
        files = files.concat(findFiles(fullPath, extensions));
      } else if (extensions.includes(extname(item))) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error);
  }
  
  return files;
}

/**
 * Check for standalone component violations
 */
function checkStandalone(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  // Check if it's a component file
  if (!content.includes('@Component')) {
    return violations;
  }
  
  // Check for standalone: false
  const standaloneFalseRegex = /standalone\s*:\s*false/;
  
  for (let i = 0; i < lines.length; i++) {
    if (standaloneFalseRegex.test(lines[i])) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].indexOf('standalone'),
        rule: 'Standalone Components Required',
        severity: 'critical',
        message: 'Component must be standalone',
        suggestion: 'Change to: standalone: true'
      });
    }
  }
  
  // Check for missing standalone property in @Component decorator
  const componentMatch = content.match(/@Component\s*\(\s*\{([^}]*)\}\s*\)/s);
  if (componentMatch && !componentMatch[1].includes('standalone')) {
    violations.push({
      file: filePath,
      line: content.substring(0, componentMatch.index).split('\n').length,
      column: 0,
      rule: 'Standalone Components Required',
      severity: 'critical',
      message: 'Missing standalone property',
      suggestion: 'Add: standalone: true'
    });
  }
  
  return violations;
}

/**
 * Check for constructor injection violations
 */
function checkConstructorInjection(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  const constructorRegex = /constructor\s*\(\s*(private|public|protected|readonly)/;
  
  for (let i = 0; i < lines.length; i++) {
    if (constructorRegex.test(lines[i])) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].indexOf('constructor'),
        rule: 'Use inject() Function',
        severity: 'critical',
        message: 'Constructor injection is not allowed. Use inject() function instead',
        suggestion: 'Replace with: private service = inject(ServiceName);'
      });
    }
  }
  
  return violations;
}

/**
 * Check for BehaviorSubject/Subject in components
 */
function checkSignalsUsage(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  // Only check component files
  if (!filePath.includes('.component.ts')) {
    return violations;
  }
  
  const subjectRegex = /new\s+(BehaviorSubject|Subject)\s*</;
  
  for (let i = 0; i < lines.length; i++) {
    if (subjectRegex.test(lines[i])) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].search(subjectRegex),
        rule: 'Use Signals for Local State',
        severity: 'critical',
        message: 'Use signal() instead of BehaviorSubject/Subject in components',
        suggestion: 'Replace with: propertyName = signal(initialValue);'
      });
    }
  }
  
  return violations;
}

/**
 * Check for OnPush change detection
 */
function checkOnPush(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  
  // Check if it's a component file
  if (!content.includes('@Component')) {
    return violations;
  }
  
  const hasOnPush = /changeDetection\s*:\s*ChangeDetectionStrategy\.OnPush/.test(content);
  const hasDefault = /changeDetection\s*:\s*ChangeDetectionStrategy\.Default/.test(content);
  
  if (hasDefault || !hasOnPush) {
    const componentLine = content.split('\n').findIndex(line => line.includes('@Component'));
    violations.push({
      file: filePath,
      line: componentLine + 1,
      column: 0,
      rule: 'OnPush Change Detection Required',
      severity: 'critical',
      message: 'Component must use OnPush change detection',
      suggestion: 'Add: changeDetection: ChangeDetectionStrategy.OnPush'
    });
  }
  
  return violations;
}

/**
 * Check for @Input/@Output decorators
 */
function checkInputOutput(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  const inputOutputRegex = /@(Input|Output)\s*\(/;
  
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(inputOutputRegex);
    if (match) {
      const decorator = match[1];
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].indexOf('@'),
        rule: 'Use Signal Inputs/Outputs',
        severity: 'critical',
        message: `@${decorator}() decorator is deprecated. Use ${decorator.toLowerCase()}() function`,
        suggestion: decorator === 'Input' 
          ? 'Replace with: propertyName = input<Type>();' 
          : 'Replace with: eventName = output<Type>();'
      });
    }
  }
  
  return violations;
}

/**
 * Check for RxJS subscription cleanup
 */
function checkRxJSCleanup(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  const hasTakeUntil = content.includes('takeUntilDestroyed') || content.includes('takeUntil');
  const subscribeRegex = /\.subscribe\s*\(/;
  
  for (let i = 0; i < lines.length; i++) {
    if (subscribeRegex.test(lines[i]) && !hasTakeUntil) {
      // Check if it's in a simple assignment (might use async pipe)
      const isSimpleAssignment = /^\s*this\.\w+\$?\s*=/.test(lines[i]);
      if (!isSimpleAssignment) {
        violations.push({
          file: filePath,
          line: i + 1,
          column: lines[i].search(subscribeRegex),
          rule: 'RxJS Subscription Cleanup Required',
          severity: 'warning',
          message: 'Subscription should be cleaned up with takeUntilDestroyed() or use async pipe',
          suggestion: 'Add .pipe(takeUntilDestroyed(this.destroyRef)) before subscribe'
        });
      }
    }
  }
  
  return violations;
}

/**
 * Check for HttpClient in components
 */
function checkHttpClientInComponent(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  // Only check component files
  if (!filePath.includes('.component.ts')) {
    return violations;
  }
  
  const httpClientRegex = /inject\s*\(\s*HttpClient\s*\)/;
  
  for (let i = 0; i < lines.length; i++) {
    if (httpClientRegex.test(lines[i])) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].search(httpClientRegex),
        rule: 'No HttpClient in Components',
        severity: 'warning',
        message: 'HttpClient should not be injected directly in components. Use a service.',
        suggestion: 'Create a service and inject that instead'
      });
    }
  }
  
  return violations;
}

/**
 * Check for 'any' type usage
 */
function checkAnyType(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  const anyTypeRegex = /:\s*any\b/;
  
  for (let i = 0; i < lines.length; i++) {
    if (anyTypeRegex.test(lines[i])) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].search(anyTypeRegex),
        rule: 'Avoid any Type',
        severity: 'warning',
        message: 'Using "any" type defeats TypeScript\'s type safety',
        suggestion: 'Define proper interface or use unknown'
      });
    }
  }
  
  return violations;
}

/**
 * Check for old control flow syntax in templates
 */
function checkControlFlowSyntax(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  // Only check HTML files
  if (!filePath.endsWith('.html')) {
    return violations;
  }
  
  const oldSyntaxRegex = /\*(ngIf|ngFor|ngSwitch)/;
  
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(oldSyntaxRegex);
    if (match) {
      violations.push({
        file: filePath,
        line: i + 1,
        column: lines[i].search(oldSyntaxRegex),
        rule: 'Use New Control Flow Syntax',
        severity: 'warning',
        message: `*${match[1]} is deprecated. Use new control flow syntax`,
        suggestion: match[1] === 'ngIf' ? 'Use @if { }' : match[1] === 'ngFor' ? 'Use @for { }' : 'Use @switch { }'
      });
    }
  }
  
  return violations;
}

/**
 * Check naming conventions
 */
function checkNamingConventions(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  // Check component selector prefix
  if (filePath.includes('.component.ts')) {
    const selectorMatch = content.match(/selector\s*:\s*['"]([^'"]+)['"]/);
    if (selectorMatch && !selectorMatch[1].startsWith('byn-') && !selectorMatch[1].startsWith('app-')) {
      const line = content.substring(0, content.indexOf(selectorMatch[0])).split('\n').length;
      violations.push({
        file: filePath,
        line,
        column: 0,
        rule: 'Component Selector Prefix',
        severity: 'warning',
        message: 'Component selector should have byn- prefix',
        suggestion: `Change selector to: 'byn-${selectorMatch[1]}'`
      });
    }
  }
  
  // Check interface naming
  const interfaceRegex = /interface\s+([A-Z][a-zA-Z0-9]*)/g;
  let match;
  while ((match = interfaceRegex.exec(content)) !== null) {
    if (!match[1].startsWith('I')) {
      const line = content.substring(0, match.index).split('\n').length;
      violations.push({
        file: filePath,
        line,
        column: match.index,
        rule: 'Interface Naming Convention',
        severity: 'warning',
        message: 'Interface should have I prefix',
        suggestion: `Rename to: I${match[1]}`
      });
    }
  }
  
  return violations;
}

/**
 * Check for SSR unsafe code
 */
function checkSSRSafety(content: string, filePath: string): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const lines = content.split('\n');
  
  const browserAPIs = ['window', 'document', 'localStorage', 'sessionStorage'];
  const hasPlatformCheck = content.includes('isPlatformBrowser');
  
  for (let i = 0; i < lines.length; i++) {
    for (const api of browserAPIs) {
      const regex = new RegExp(`\\b${api}\\b`);
      if (regex.test(lines[i]) && !hasPlatformCheck) {
        violations.push({
          file: filePath,
          line: i + 1,
          column: lines[i].search(regex),
          rule: 'SSR Platform Check Required',
          severity: 'warning',
          message: `Direct usage of ${api} will break in SSR`,
          suggestion: 'Wrap in isPlatformBrowser() check'
        });
        break; // Only report once per line
      }
    }
  }
  
  return violations;
}

/**
 * Main validation function
 */
export function validateAngularRules(rootDir: string = 'src'): ValidationResult {
  console.log('🔍 Starting Angular 21 Rules Validation...\n');
  
  // Find all TypeScript and HTML files
  const files = findFiles(rootDir, ['.ts', '.html']);
  console.log(`📁 Found ${files.length} files to check\n`);
  
  const allViolations: RuleViolation[] = [];
  
  // Run all checks
  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf-8');
      
      // TypeScript checks
      if (file.endsWith('.ts')) {
        allViolations.push(...checkStandalone(content, file));
        allViolations.push(...checkConstructorInjection(content, file));
        allViolations.push(...checkSignalsUsage(content, file));
        allViolations.push(...checkOnPush(content, file));
        allViolations.push(...checkInputOutput(content, file));
        allViolations.push(...checkRxJSCleanup(content, file));
        allViolations.push(...checkHttpClientInComponent(content, file));
        allViolations.push(...checkAnyType(content, file));
        allViolations.push(...checkNamingConventions(content, file));
        allViolations.push(...checkSSRSafety(content, file));
      }
      
      // HTML template checks
      if (file.endsWith('.html')) {
        allViolations.push(...checkControlFlowSyntax(content, file));
      }
    } catch (error) {
      console.error(`Error checking ${file}:`, error);
    }
  }
  
  // Calculate summary
  const summary = {
    critical: allViolations.filter(v => v.severity === 'critical').length,
    warning: allViolations.filter(v => v.severity === 'warning').length,
    info: allViolations.filter(v => v.severity === 'info').length
  };
  
  return {
    violations: allViolations,
    summary
  };
}

/**
 * CLI entry point
 */
if (require.main === module) {
  const result = validateAngularRules();
  
  console.log('\n📊 Validation Results\n');
  console.log('='.repeat(50));
  
  // Group by severity
  const critical = result.violations.filter(v => v.severity === 'critical');
  const warnings = result.violations.filter(v => v.severity === 'warning');
  const info = result.violations.filter(v => v.severity === 'info');
  
  // Display critical issues
  if (critical.length > 0) {
    console.log(`\n❌ CRITICAL ISSUES (${critical.length}) - MUST FIX\n`);
    critical.forEach((v, i) => {
      console.log(`${i + 1}. ${v.file}:${v.line}:${v.column}`);
      console.log(`   Rule: ${v.rule}`);
      console.log(`   Issue: ${v.message}`);
      console.log(`   Fix: ${v.suggestion}\n`);
    });
  }
  
  // Display warnings
  if (warnings.length > 0) {
    console.log(`\n⚠️  WARNINGS (${warnings.length}) - SHOULD FIX\n`);
    warnings.forEach((v, i) => {
      console.log(`${i + 1}. ${v.file}:${v.line}:${v.column}`);
      console.log(`   Rule: ${v.rule}`);
      console.log(`   Suggestion: ${v.suggestion}\n`);
    });
  }
  
  // Display info
  if (info.length > 0) {
    console.log(`\n💡 INFO (${info.length}) - CONSIDER\n`);
    info.forEach((v, i) => {
      console.log(`${i + 1}. ${v.file}:${v.line}`);
      console.log(`   ${v.message}\n`);
    });
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('\n📈 Summary:');
  console.log(`   Critical: ${result.summary.critical}`);
  console.log(`   Warnings: ${result.summary.warning}`);
  console.log(`   Info: ${result.summary.info}`);
  
  // Exit code
  if (result.summary.critical > 0) {
    console.log('\n⛔ VALIDATION FAILED - Critical issues found\n');
    process.exit(1);
  } else if (result.summary.warning > 0) {
    console.log('\n⚠️  VALIDATION PASSED WITH WARNINGS\n');
    process.exit(0);
  } else {
    console.log('\n✅ VALIDATION PASSED - No issues found\n');
    process.exit(0);
  }
}
