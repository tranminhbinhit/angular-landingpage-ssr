# Kiro AI Code Review System

Hệ thống review code tự động cho Angular 21 với AI-powered checks và quality gates.

## 📁 Cấu trúc

```
.kiro/
├── hooks/                          # Kiro event hooks
│   ├── file-save-review.json       # Review khi save file
│   ├── pre-write-review.json       # Review trước khi agent ghi file
│   ├── post-task-review.json       # Review sau khi hoàn thành task
│   └── manual-full-review.json     # Review thủ công (user trigger)
├── steering/                       # Quy tắc và hướng dẫn
│   └── angular.md                  # Angular 21 coding standards
├── scripts/                        # Validation scripts
│   ├── check-build.sh              # Build checker
│   ├── check-angular-rules.ts      # Angular rules validator
│   └── generate-review-report.ts   # Review report generator
├── logs/                           # Build logs (auto-generated)
└── README.md                       # File này

.agent/
└── code-reviewer.md                # AI Code Reviewer agent definition

.gitlab-ci.yml                      # GitLab CI/CD pipeline
```

---

## 🚀 Quick Start

### 1. Hooks đã được cài đặt

Kiro hooks tự động active khi:

- **File Save**: Mỗi lần save `.ts`, `.html`, `.scss` → Review ngay lập tức
- **Pre-write**: Trước khi AI agent ghi code → Tự review và fix
- **Post-task**: Sau khi hoàn thành task → Generate full report
- **Manual**: Click button "Run Hook" trong Kiro UI

### 2. Review thủ công

```bash
# Full review (build + test + rules)
npm run build
npm run test -- --code-coverage
npx ts-node .kiro/scripts/check-angular-rules.ts

# Chỉ check Angular rules
npx ts-node .kiro/scripts/check-angular-rules.ts

# Generate review report
npx ts-node .kiro/scripts/generate-review-report.ts
```

### 3. Trước khi commit

```bash
# Chạy build và test
bash .kiro/scripts/check-build.sh

# Check rules
npx ts-node .kiro/scripts/check-angular-rules.ts

# Nếu tất cả pass → Commit
git add .
git commit -m "feat: your feature"
git push
```

---

## 🎯 Quy tắc Review

### 🔴 CRITICAL (BLOCK - Phải sửa)

1. **Standalone Components**: Tất cả components phải `standalone: true`
2. **inject() Function**: Dùng `inject()` thay vì constructor injection
3. **Signals**: Dùng `signal()` cho local state
4. **OnPush**: Tất cả components phải `ChangeDetectionStrategy.OnPush`
5. **Signal I/O**: Dùng `input()`/`output()` thay vì `@Input`/`@Output`
6. **Test Coverage**: Phải ≥ 70%
7. **Build**: `npm run build` phải pass

### 🟡 WARNING (Nên sửa)

1. **RxJS Cleanup**: Dùng `takeUntilDestroyed()` hoặc async pipe
2. **HttpClient**: Không inject trong component, dùng service
3. **Type Safety**: Tránh `any`, dùng proper types
4. **Control Flow**: Dùng `@if`, `@for` thay vì `*ngIf`, `*ngFor`
5. **Naming**: Components có prefix `byn-`, services có suffix `Service`
6. **SSR**: Check `isPlatformBrowser()` khi dùng browser APIs

### 🔵 INFO (Optional)

1. Thêm JSDoc comments
2. Functions < 50 lines
3. Avoid code duplication

---

## ⚙️ Cấu hình Hooks

Hooks được định nghĩa trong `.kiro/hooks/*.json`. Để chỉnh sửa:

### Thay đổi file patterns

```json
{
  "when": {
    "type": "fileEdited",
    "patterns": ["src/**/*.ts", "projects/**/*.ts"]
  }
}
```

### Thay đổi timeout

```json
{
  "then": {
    "type": "runCommand",
    "command": "npm run build",
    "timeout": 300  // 5 phút
  }
}
```

### Tắt/Bật hooks

Rename file: `file-save-review.json` → `file-save-review.json.disabled`

---

## 🔧 Scripts

### check-build.sh

Kiểm tra build cho cả main app và library.

```bash
bash .kiro/scripts/check-build.sh
```

**Output:**
- ✅ Build successful
- ❌ Build failed (with log file)

**Logs:** `.kiro/logs/build-YYYYMMDD-HHMMSS.log`

### check-angular-rules.ts

Validate Angular 21 rules trong source code.

```bash
npx ts-node .kiro/scripts/check-angular-rules.ts
```

**Checks:**
- Standalone components
- inject() usage
- Signals
- OnPush
- RxJS cleanup
- Naming conventions
- SSR safety

**Exit Codes:**
- `0`: Pass
- `1`: Critical issues found

### generate-review-report.ts

Tạo markdown report từ validation results.

```bash
npx ts-node .kiro/scripts/generate-review-report.ts \
  --branch=feature/user-management \
  --output=review-report.md \
  --verbose
```

**Options:**
- `--branch`: Branch name (default: current)
- `--output`: Output file (default: review-report.md)
- `--verbose`: Include passed checks

**Output:** `review-report.md` với format chuẩn

---

## 🔄 GitLab CI/CD

Pipeline tự động chạy khi push code.

### Stages

1. **Validate**: Lint + Angular rules check
2. **Build**: Build library + app
3. **Test**: Unit tests + coverage check
4. **Review**: Generate AI review report
5. **Deploy**: (Optional, chưa config)

### Setup GitLab Runner

```bash
# Install GitLab Runner
curl -L https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh | sudo bash
sudo apt-get install gitlab-runner

# Register runner
sudo gitlab-runner register \
  --url https://gitlab.com/ \
  --registration-token YOUR_TOKEN \
  --executor docker \
  --docker-image node:18
```

### Configure Variables

GitLab Project > Settings > CI/CD > Variables:

- `GITLAB_TOKEN` (optional): Để post comment vào MR
- `COVERAGE_THRESHOLD`: Minimum coverage % (default: 70)

### Protected Branches

GitLab > Settings > Repository > Protected Branches:

- Protect: `main`, `master`, `develop`
- Require pipeline to pass before merge

---

## 📊 Review Report Format

Example: `review-report.md`

```markdown
# 🔍 Code Review Report

**Branch:** feature/user-management
**Date:** 2026-06-20T10:30:00Z
**Reviewer:** AI Agent (Kiro)

## 📊 Executive Summary

### ⛔ **DO NOT MERGE**
Found 2 critical issues that must be fixed.

| Severity | Count | Status |
|----------|-------|--------|
| 🔴 Critical | 2 | ❌ Fail |
| 🟡 Warning | 3 | ⚠️ Review |
| 🔵 Info | 1 | ℹ️ Optional |

## ❌ Critical Issues (2)

### 1. Use inject() Function
**Location:** `src/app/user/user.component.ts:15:2`
**Issue:** Constructor injection not allowed
**Fix:**
\`\`\`typescript
private userService = inject(UserService);
\`\`\`

... (chi tiết các issues khác)
```

---

## 🎓 Best Practices

### Developer Workflow

```
1. Create feature branch
   git checkout -b feature/user-management

2. Write code
   - Kiro hooks review on save
   - Fix issues immediately

3. Before commit
   bash .kiro/scripts/check-build.sh
   npx ts-node .kiro/scripts/check-angular-rules.ts

4. Commit
   git commit -m "feat: add user management"

5. Push
   git push origin feature/user-management
   - GitLab pipeline runs
   - Review report generated

6. Create Merge Request
   - Check pipeline status
   - Review AI-generated report
   - Fix any blocking issues

7. Merge
   - After approval
   - All checks must pass
```

### Khi Pipeline Fail

1. Check pipeline log trong GitLab
2. Download `review-report.md` artifact
3. Fix issues locally
4. Re-run checks
5. Push lại

### Emergency Bypass

**KHÔNG khuyến khích**, nhưng nếu thực sự cần:

```bash
# Skip hooks locally (commit only)
git commit --no-verify

# Force push (위험!)
git push --no-verify
```

**Lưu ý**: GitLab pipeline vẫn sẽ chạy và có thể block merge!

---

## 🐛 Troubleshooting

### Hook không chạy

1. Check file `.kiro/hooks/*.json` tồn tại
2. Verify JSON syntax (dùng JSONLint)
3. Restart Kiro
4. Check Kiro logs

### Build script fail

```bash
# Check Node version
node --version  # Should be 18+

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check Angular CLI
ng version
```

### Rules check false positive

Nếu rule check sai:

1. Check `.kiro/steering/angular.md` cho exceptions
2. Add comment ignore (use sparingly):
   ```typescript
   // @ts-ignore - Third-party library forces 'any'
   const data: any = externalLib.getData();
   ```

### GitLab pipeline stuck

1. Check runner status: GitLab > CI/CD > Runners
2. Verify runner has capacity
3. Check pipeline timeout settings
4. Review job logs

---

## 📚 Resources

### Documentation

- [Angular 21 Rules](.kiro/steering/angular.md)
- [Code Reviewer Agent](../.agent/code-reviewer.md)
- [GitLab CI/CD](../.gitlab-ci.yml)

### Angular 21 Resources

- [Angular Documentation](https://angular.dev)
- [Signals Guide](https://angular.dev/guide/signals)
- [Standalone Components](https://angular.dev/guide/components/importing)
- [Control Flow](https://angular.dev/guide/templates/control-flow)

### Tools

- [TypeScript](https://www.typescriptlang.org/)
- [RxJS](https://rxjs.dev/)
- [GitLab CI](https://docs.gitlab.com/ee/ci/)

---

## 🤝 Contributing

### Adding New Rules

1. Update `.kiro/steering/angular.md`
2. Add check in `.kiro/scripts/check-angular-rules.ts`
3. Test with sample violations
4. Update documentation

### Modifying Hooks

1. Edit `.kiro/hooks/*.json`
2. Test locally
3. Document changes
4. Commit with clear message

### Reporting Issues

1. Check existing documentation
2. Gather information:
   - Error messages
   - File paths
   - Kiro version
3. Create issue with reproduction steps

---

## 📝 Changelog

### v1.0.0 (2026-06-20)

**Initial Release**

- ✅ Angular 21 rules enforcement
- ✅ Kiro hooks (fileEdited, preToolUse, postTaskExecution, userTriggered)
- ✅ Build validation scripts
- ✅ GitLab CI/CD pipeline
- ✅ AI Code Reviewer agent
- ✅ Comprehensive documentation

**Rules Implemented:**
- Standalone components
- inject() function
- Signals for state
- OnPush change detection
- Signal inputs/outputs
- RxJS cleanup
- HttpClient placement
- Type safety
- Naming conventions
- SSR safety

---

**Maintained by:** Development Team
**Last Updated:** 2026-06-20
**Version:** 1.0.0
