# Kế hoạch triển khai AI Agent Review Code cho Angular-BYN

## 📋 Tổng quan

Tạo hệ thống AI agent review code tự động trên Kiro để:
- Kiểm soát chất lượng code Angular 21
- Đảm bảo `npm run build` không lỗi trước CI/CD
- Tuân thủ Angular best practices và coding conventions
- Ngăn chặn lỗi trước khi merge vào branch chính

---

## 🎯 Mục tiêu

### Mục tiêu chính:
1. **Chặn lỗi build** trước khi code lên GitLab
2. **Enforce Angular rules** (standalone, inject(), signals, OnPush, RxJS cleanup)
3. **Review architecture** (component structure, service patterns)
4. **Tự động hóa** quy trình review để giảm manual review

### Mục tiêu phụ:
- Cải thiện code quality
- Giảm thời gian CI/CD fail
- Đào tạo developer qua feedback

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────────────┐
│                         DEVELOPER                            │
│                    (Write Angular Code)                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    KIRO LOCAL HOOKS                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐│
│  │  fileEdited     │  │  preToolUse     │  │ userTriggered││
│  │  (Instant)      │  │  (Agent Write)  │  │  (Manual)    ││
│  └────────┬────────┘  └────────┬────────┘  └──────┬───────┘│
│           └───────────────┬─────────────────────────┘        │
│                           ↓                                  │
│              ┌────────────────────────┐                      │
│              │   CODE REVIEWER AGENT  │                      │
│              │  (.agent/code-reviewer) │                     │
│              └────────────┬───────────┘                      │
└───────────────────────────┼──────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            ↓               ↓               ↓
    ┌──────────────┐ ┌──────────┐ ┌──────────────┐
    │ Angular Rules│ │Git Diff  │ │Build Checker │
    │   Validator  │ │ Analyzer │ │   (npm)      │
    └──────┬───────┘ └────┬─────┘ └──────┬───────┘
           │              │               │
           └──────────────┼───────────────┘
                          ↓
                 ┌────────────────┐
                 │  REVIEW REPORT │
                 │  Critical/     │
                 │  Major/Minor   │
                 └────────┬───────┘
                          │
                          ↓
              ┌───────────────────────┐
              │   DECISION GATE       │
              │  - Block (Critical)   │
              │  - Warn (Major)       │
              │  - Info (Minor)       │
              └───────────┬───────────┘
                          │
             ┌────────────┴────────────┐
             ↓                         ↓
    ┌────────────────┐        ┌───────────────┐
    │  Allow Commit  │        │ Block & Report│
    └────────┬───────┘        └───────────────┘
             │
             ↓
    ┌────────────────┐
    │   GIT PUSH     │
    └────────┬───────┘
             │
             ↓
┌────────────────────────────────────────────────────────────┐
│                      GITLAB CI/CD                           │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Build Stage │  │  Test Stage  │  │ Review Stage │      │
│  │ (npm build) │  │ (npm test)   │  │ (AI Summary) │      │
│  └──────┬──────┘  └──────┬───────┘  └──────┬───────┘      │
│         └────────────────┼──────────────────┘              │
│                          ↓                                  │
│                  ┌───────────────┐                          │
│                  │  MERGE GATE   │                          │
│                  │  (Protected)  │                          │
│                  └───────┬───────┘                          │
└──────────────────────────┼──────────────────────────────────┘
                           ↓
                  ┌────────────────┐
                  │ MERGE TO MAIN  │
                  └────────────────┘
```

---

## 📁 Cấu trúc File

```
angular-byn/
├── .agent/
│   └── code-reviewer.md          # Agent definition (đã có)
├── .kiro/
│   ├── hooks/
│   │   ├── file-save-review.json      # Hook: fileEdited
│   │   ├── pre-write-review.json      # Hook: preToolUse
│   │   └── manual-review.json         # Hook: userTriggered
│   ├── steering/
│   │   └── angular.md                 # Angular rules (đã có)
│   └── scripts/
│       ├── check-build.sh             # Build checker
│       ├── check-angular-rules.ts     # Angular validator
│       └── generate-review-report.ts  # Report generator
├── document/
│   ├── plan-ai-agent-review.md        # File này
│   └── questions.md                    # Câu hỏi làm rõ (đã tạo)
└── .gitlab-ci.yml                     # CI/CD config
```

---

## 🔧 Chi tiết triển khai

### 1. Kiro Hooks

#### Hook 1: File Save Review (fileEdited)
**Mục đích:** Review instant khi developer lưu file Angular

```json
{
  "name": "Angular File Save Review",
  "version": "1.0.0",
  "description": "Review Angular code instantly on save",
  "when": {
    "type": "fileEdited",
    "patterns": ["src/**/*.ts", "src/**/*.html", "src/**/*.scss"]
  },
  "then": {
    "type": "askAgent",
    "prompt": "Review the changed file against Angular 21 rules in .kiro/steering/angular.md. Check: 1) Standalone component usage, 2) inject() vs constructor, 3) Signal usage, 4) RxJS subscription cleanup, 5) OnPush strategy, 6) No HttpClient in component. Report ONLY critical issues that break build or best practices."
  }
}
```

#### Hook 2: Pre-write Review (preToolUse)
**Mục đích:** Review code trước khi AI agent ghi file

```json
{
  "name": "Pre-write Code Review",
  "version": "1.0.0",
  "description": "Review AI-generated code before writing to files",
  "when": {
    "type": "preToolUse",
    "toolTypes": ["write"]
  },
  "then": {
    "type": "askAgent",
    "prompt": "You are about to write Angular code. Verify it follows: 1) Standalone components, 2) inject() pattern, 3) Signals for local state, 4) Proper RxJS cleanup, 5) OnPush change detection, 6) No direct HttpClient. Report violations and suggest fixes."
  }
}
```

#### Hook 3: Manual Full Review (userTriggered)
**Mục đích:** Developer trigger review toàn diện

```json
{
  "name": "Manual Full Review",
  "version": "1.0.0",
  "description": "Comprehensive review including build check",
  "when": {
    "type": "userTriggered"
  },
  "then": {
    "type": "runCommand",
    "command": "npm run lint && npm run build",
    "timeout": 300
  }
}
```

---

### 2. Code Reviewer Agent

**File:** `.agent/code-reviewer.md` (đã tồn tại, cần enhance)

**Nhiệm vụ:**
1. Parse git diff để lấy changed lines
2. Áp dụng Angular rules từ steering file
3. Check RxJS patterns (subscribe/unsubscribe)
4. Validate component architecture
5. Generate structured report

**Output format:**
```markdown
## 🔍 Review Findings

### ❌ Critical Issues (Build Breaking)
- [ ] File: `src/app/user/user.component.ts:45`
  - **Problem:** Subscribe without takeUntil/async pipe
  - **Rule violated:** RxJS must unsubscribe
  - **Solution:** Add takeUntilDestroyed() or use async pipe

### ⚠️ Major Issues (Best Practice)
- [ ] File: `src/app/auth/auth.service.ts:12`
  - **Problem:** Constructor injection instead of inject()
  - **Rule violated:** Use inject() instead of constructor injection
  - **Solution:** Replace constructor DI with inject()

### 💡 Minor Issues (Code Quality)
- [ ] File: `src/app/shared/utils.ts:22`
  - **Problem:** Using 'any' type
  - **Rule violated:** Avoid any type
  - **Solution:** Define proper interface

---

**Summary:** 1 Critical, 2 Major, 1 Minor
**Recommendation:** ⛔ DO NOT MERGE until Critical issues fixed
```

---

### 3. Build Checker Script

**File:** `.kiro/scripts/check-build.sh`

```bash
#!/bin/bash
# Check if Angular project builds successfully

echo "🔨 Running Angular build check..."

# Run build in production mode
npm run build -- --configuration=production 2>&1 | tee build.log

# Check exit code
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    exit 0
else
    echo "❌ Build failed! Check build.log for details"
    exit 1
fi
```

---

### 4. Angular Rules Validator (TypeScript)

**File:** `.kiro/scripts/check-angular-rules.ts`

```typescript
// Validate Angular 21 rules against code
import { readFileSync } from 'fs';
import { glob } from 'glob';

interface RuleViolation {
  file: string;
  line: number;
  rule: string;
  severity: 'critical' | 'major' | 'minor';
  message: string;
}

const rules = {
  noConstructorInjection: /constructor\s*\([^)]*private|public|protected[^)]*\)/g,
  noSubscribeWithoutCleanup: /\.subscribe\s*\(/g,
  useStandalone: /Component\s*\(\s*\{[^}]*standalone\s*:\s*false/g,
  noHttpClientInComponent: /private\s+http\s*:\s*HttpClient/g,
};

export async function validateAngularRules(patterns: string[]): Promise<RuleViolation[]> {
  const violations: RuleViolation[] = [];
  const files = await glob(patterns);

  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    // Check constructor injection
    if (rules.noConstructorInjection.test(content)) {
      violations.push({
        file,
        line: findLineNumber(content, rules.noConstructorInjection),
        rule: 'Use inject() instead of constructor injection',
        severity: 'major',
        message: 'Replace constructor DI with inject() function'
      });
    }

    // Check subscribe without cleanup
    if (rules.noSubscribeWithoutCleanup.test(content) && !content.includes('takeUntil')) {
      violations.push({
        file,
        line: findLineNumber(content, rules.noSubscribeWithoutCleanup),
        rule: 'RxJS must unsubscribe',
        severity: 'critical',
        message: 'Add takeUntilDestroyed() or use async pipe'
      });
    }
  }

  return violations;
}

function findLineNumber(content: string, regex: RegExp): number {
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) return i + 1;
  }
  return 0;
}
```

---

## 🚀 Quy trình làm việc

### Scenario 1: Developer sửa file component

1. Developer mở `user.component.ts`
2. Thêm subscription mới: `this.userService.getUser().subscribe(...)`
3. **Save file** → Trigger hook `fileEdited`
4. Kiro agent analyze code
5. Phát hiện: Subscribe không có cleanup
6. **Report:** ❌ Critical - RxJS must unsubscribe
7. Developer fix: Add `takeUntilDestroyed()`
8. Save lại → ✅ Pass

### Scenario 2: AI agent tạo code mới

1. User yêu cầu: "Tạo auth service"
2. Kiro agent chuẩn bị ghi file `auth.service.ts`
3. **Trigger preToolUse hook** → Review code chưa ghi
4. Agent tự review code của mình
5. Nếu có lỗi → Sửa trước khi ghi
6. Ghi file → ✅ Code đã compliant

### Scenario 3: Trước khi commit

1. Developer chạy manual review: Click hook button
2. Run `npm run lint && npm run build`
3. Build thành công → ✅ Ready to commit
4. Build fail → ❌ Fix issues first
5. Commit và push to GitLab

### Scenario 4: Merge Request trên GitLab

1. Create MR từ feature branch → develop
2. GitLab CI trigger
3. Run build + tests
4. AI agent generate review summary trong MR comment
5. Reviewer check findings
6. Approve nếu pass → Merge

---

## ⚙️ Cấu hình GitLab CI/CD

**File:** `.gitlab-ci.yml`

```yaml
stages:
  - validate
  - build
  - test
  - review

# Stage 1: Validate code quality
lint:
  stage: validate
  script:
    - npm ci
    - npm run lint
  only:
    - merge_requests

# Stage 2: Build check
build:
  stage: build
  script:
    - npm ci
    - npm run build -- --configuration=production
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour
  only:
    - merge_requests
    - develop
    - main

# Stage 3: Run tests
test:
  stage: test
  script:
    - npm ci
    - npm run test -- --watch=false --browsers=ChromeHeadless
  coverage: '/Lines\s*:\s*(\d+\.\d+)%/'
  only:
    - merge_requests

# Stage 4: AI Review Summary
ai-review:
  stage: review
  script:
    - npm ci
    - node .kiro/scripts/generate-review-report.ts
  artifacts:
    reports:
      codequality: code-quality-report.json
  only:
    - merge_requests
  allow_failure: true
```

---

## 📊 Severity Levels

### ❌ Critical (Build Breaking)
**Action:** ⛔ BLOCK commit/merge
- Build errors
- TypeScript compilation errors
- Missing dependencies
- Subscribe without cleanup (memory leak)
- Security vulnerabilities

### ⚠️ Major (Best Practice Violations)
**Action:** ⚠️ WARN (allow but notify)
- Constructor injection (should use inject())
- Not using standalone components
- Not using OnPush
- Direct HttpClient in component
- Using 'any' type

### 💡 Minor (Code Quality)
**Action:** ℹ️ INFO (suggest improvement)
- Missing JSDoc comments
- Long methods (>50 lines)
- Complex conditions
- Code duplication
- Inconsistent naming

---

## 🎓 Đào tạo và Adoption

### Phase 1: Soft Launch (Tuần 1-2)
- Enable hooks ở mode WARNING (không block)
- Thu thập feedback từ team
- Fine-tune rules và thresholds

### Phase 2: Enforcing (Tuần 3-4)
- Enable BLOCKING mode cho Critical issues
- Training session về Angular best practices
- Update documentation

### Phase 3: Optimization (Tuần 5+)
- Analyze metrics (false positives, review time)
- Add custom rules cho project specifics
- Integrate với GitLab MR templates

---

## 📈 Metrics để đo lường thành công

1. **Build failure rate giảm** (mục tiêu: -50% trong 1 tháng)
2. **Code review time giảm** (less manual review needed)
3. **Rule compliance tăng** (số lượng best practice violations giảm)
4. **Developer satisfaction** (survey sau 1 tháng)

---

## 🔄 Next Steps

1. **Trả lời các câu hỏi trong `questions.md`**
2. Tạo các Kiro hooks theo config phía trên
3. Test hooks với sample code
4. Enhance `.agent/code-reviewer.md` với detailed instructions
5. Setup GitLab CI/CD pipeline
6. Pilot với 1-2 developers trước khi rollout toàn team

---

## ❓ Câu hỏi cần làm rõ

Vui lòng đọc và trả lời file **`document/questions.md`** để tôi có thể:
- Tùy chỉnh hooks phù hợp với workflow của team
- Xác định severity levels và blocking rules
- Config GitLab integration
- Customize rules cho project angular-byn

**Sau khi có câu trả lời, tôi sẽ:**
1. Generate đầy đủ hook files
2. Create scripts cho build check và validation
3. Setup GitLab CI config
4. Tạo documentation cho team