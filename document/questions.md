# Câu hỏi làm rõ yêu cầu AI Agent Review Code

## 1. Thời điểm Review

**Câu hỏi:** Bạn muốn AI agent review code ở thời điểm nào?

**Các lựa chọn:**
- **A. Pre-commit (trước khi commit):** Review ngay khi developer sắp commit code
  - ✅ Ưu điểm: Phát hiện lỗi sớm, không có commit "bẩn"
  - ❌ Nhược điểm: Làm chậm quá trình commit, có thể gây khó chịu

- **B. Pre-push (trước khi push):** Review khi developer push code lên remote
  - ✅ Ưu điểm: Cho phép commit local linh hoạt, chặn lỗi trước khi lên remote
  - ❌ Nhược điểm: Developer có thể có nhiều commit cần review

- **C. Pre-merge (trước khi merge MR/PR):** Review khi tạo/cập nhật merge request
  - ✅ Ưu điểm: Review toàn bộ thay đổi của feature, không làm chậm workflow cá nhân
  - ❌ Nhược điểm: Phát hiện lỗi muộn hơn

- **D. Kết hợp:** Sử dụng nhiều mốc thời gian
  - Pre-commit: Check lint + build nhanh
  - Pre-merge: Review chi tiết architecture + best practices

**Câu trả lời của bạn:** D

---

## 2. Mức độ Review

**Câu hỏi:** AI agent nên review ở mức độ nào?

**Các lựa chọn:**
- **A. Chặn hoàn toàn (Blocking):** Không cho commit/merge nếu có lỗi
  - Phù hợp: Critical errors (build fail, security issues)
  
- **B. Cảnh báo (Warning):** Hiển thị lỗi nhưng vẫn cho phép tiếp tục
  - Phù hợp: Code style, best practices
  
- **C. Thông tin (Info):** Gợi ý cải thiện
  - Phù hợp: Refactoring suggestions

**Câu trả lời của bạn:** a

---

## 3. Phạm vi Kiểm tra

**Câu hỏi:** Agent nên kiểm tra những gì?

**Các tiêu chí:**
- [x ] **Build check:** `npm run build` phải pass
- [ ] **Lint check:** `npm run lint` phải pass
- [x ] **Unit test:** `npm run test` phải pass
- [ x] **Angular rules:** Tuân thủ quy tắc trong `.kiro/steering/angular.md`
- [ ] **Architecture review:** Component structure, service organization
- [ ] **RxJS patterns:** Subscription management, operator usage
- [ ] **Performance:** Change detection, memory leaks
- [ ] **Security:** XSS, injection vulnerabilities
- [ ] **Accessibility:** ARIA, keyboard navigation

**Câu trả lời của bạn (chọn các mục cần check):** _______________

---

## 4. Tích hợp GitLab CI/CD

**Câu hỏi:** Agent có cần tích hợp với GitLab CI/CD không?

**Các lựa chọn:**
- **A. Chỉ local (Kiro hooks):** Agent chỉ chạy trên máy developer qua Kiro
  - ✅ Nhanh, không cần config CI
  - ❌ Developer có thể bypass
  
- **B. Chỉ CI/CD:** Agent chạy trên GitLab pipeline
  - ✅ Bắt buộc, không thể bypass
  - ❌ Chậm hơn, phụ thuộc runner
  
- **C. Kết hợp:** Local (nhanh) + CI/CD (đảm bảo)
  - ✅ Tốt nhất cả 2
  - ❌ Cần setup nhiều

**Câu trả lời của bạn:** c

---

## 5. Cấu hình Hook Events

**Câu hỏi:** Bạn muốn sử dụng Kiro hook nào?

**Các hook có sẵn:**
- [ x] **fileEdited:** Review ngay khi lưu file `.ts`, `.html`, `.scss`
- [ x] **preToolUse (write):** Review trước khi agent ghi file
- [ ] **preTaskExecution:** Review trước khi chạy task trong spec
- [ x] **postTaskExecution:** Review sau khi hoàn thành task
- [ ] **userTriggered:** Developer tự trigger review thủ công

**Câu trả lời của bạn:** 

---

## 6. Xử lý lỗi

**Câu hỏi:** Khi phát hiện lỗi, agent nên làm gì?

**Các lựa chọn:**
- **A. Auto-fix:** Tự động sửa lỗi đơn giản (lint, format)
- **B. Suggest fix:** Đưa ra gợi ý, developer tự quyết định
- **C. Block & report:** Chặn và báo cáo chi tiết
- **D. Create issue:** Tạo GitLab issue để track

**Câu trả lời của bạn:** b

---

## 7. Báo cáo và Thông báo

**Câu hỏi:** Bạn muốn nhận thông báo review như thế nào?

**Các hình thức:**
- [ x] Console output trong Kiro
- [ x] File report (Markdown/HTML)
- [ ] GitLab MR comment
- [ ] Slack/Teams notification
- [ ] Email summary

**Câu trả lời của bạn:** _______________

---

## 8. Quy tắc riêng cho Project

**Câu hỏi:** Ngoài quy tắc trong `angular.md`, có quy tắc riêng nào cho project `angular-byn` không?

**Ví dụ:**
- Naming convention cho component/service
- Folder structure requirements
- Import order
- Comment/documentation requirements
- Specific libraries to use/avoid

**Câu trả lời của bạn:** Hiện ti angular.md tạo chưa hoàn thiện. hãy tạo lại theo chuẩn hoàn toàn

---

## 9. Performance và Timeout

**Câu hỏi:** Agent có giới hạn thời gian chạy không?

**Lưu ý:**
- `npm run build` có thể mất 30s - 2 phút
- Review toàn bộ codebase có thể mất lâu

**Các lựa chọn:**
- **A. Review chỉ changed files:** Nhanh nhưng có thể miss issues
- **B. Review toàn bộ:** Chậm nhưng đảm bảo
- **C. Smart review:** Changed files + affected files
- **D. Set timeout:** Ví dụ 5 phút

**Câu trả lời của bạn:** b

---

## 10. Branch Strategy

**Câu hỏi:** Project sử dụng Git flow như thế nào?

**Thông tin cần biết:**
- Branch chính: `main`, `master`, `develop`?
- Feature branches: Pattern `feature/*`?
- Protected branches nào cần review nghiêm ngặt?
- Merge strategy: Squash, rebase, merge commit?

**Câu trả lời của bạn:** Branch chính: `main`, `master`, Feature branches: Pattern `feature/*`?

---

## Tóm tắt Recommendation

Dựa trên best practices, tôi đề xuất:

### 🎯 Chiến lược Multi-layer Review:

1. **Layer 1 - Fast Local Check (Pre-commit hook)**
   - Lint check
   - Basic Angular rules
   - Changed files only
   - Timeout: 30s

2. **Layer 2 - Full Local Check (Pre-push hook)**
   - Build check
   - Unit tests
   - Architecture review
   - Timeout: 5 phút

3. **Layer 3 - CI/CD Gate (Merge Request)**
   - Full test suite
   - Security scan
   - Coverage check
   - Blocking merge nếu fail

### 📋 Cấu hình đề xuất:
- Hook: `fileEdited` (instant feedback) + `preToolUse` (agent actions)
- Severity: Critical = Block, Major = Warning, Minor = Info
- Auto-fix: Chỉ cho lint/format issues
- Report: Console + MR comment

**Bạn đồng ý với đề xuất này?** ok lưu ý các thông tin đều chưa có cần xây dựng từ đầu


---

## 📝 CÂU HỎI BỔ SUNG CẦN LÀM RÕ

### 11. Chi tiết về Blocking Level cho Major Issues

**Câu hỏi:** Trong câu 2 bạn chọn "a - Chặn hoàn toàn", nhưng cần làm rõ hơn cho từng loại lỗi:

**Major Issues (Best Practices):**
- **Constructor injection thay vì inject():**
  - [ x] BLOCK (không cho commit)
  - [ ] WARNING (cảnh báo nhưng vẫn cho commit)
  
- **Không sử dụng OnPush change detection:**
  - [ ] BLOCK (bắt buộc phải dùng OnPush)
  - [x ] WARNING (khuyến khích nhưng không bắt buộc)
  
- **Sử dụng 'any' type:**
  - [] BLOCK (nghiêm cấm any)
  - [x ] WARNING (cho phép any trong trường hợp đặc biệt)
  
- **Component gọi trực tiếp HttpClient:**
  - [x ] BLOCK (bắt buộc phải dùng Service)
  - [ ] WARNING (khuyến khích refactor)

**Đề xuất:** Critical = BLOCK, Major = WARNING (để không làm chậm workflow quá nhiều)

**Câu trả lời của bạn:** Critical = BLOCK, Major = WARNING (để không làm chậm workflow quá nhiều)

---

### 12. Test Coverage Requirements

**Câu hỏi:** Yêu cầu về Unit Test như thế nào?

**Các lựa chọn:**
- **A. Unit test fail = BLOCK:** Không cho commit nếu test fail
- **B. Unit test fail = WARNING:** Cảnh báo nhưng vẫn cho commit WIP
- **C. Không check test:** Chỉ check build

**Coverage requirement:**
- [ ] Không yêu cầu coverage tối thiểu
- [ x] Yêu cầu coverage ≥ 70%
- [ ] Yêu cầu coverage ≥ 80%
- [ ] Yêu cầu coverage ≥ 90%

**Câu trả lời của bạn:** a

---

### 13. GitLab Integration Details

**Câu hỏi:** Chi tiết về GitLab CI/CD setup?

**GitLab Environment:**
- [x ] GitLab.com (cloud)
- [ ] GitLab Self-hosted
- GitLab URL: _______________

**GitLab Runner:**
- [ ] Đã có runner sẵn sàng
- [ x] Chưa có, cần setup
- Runner type: [ ] Shared [ ] Specific [ ] Group

**GitLab Token:**
- [ ] Có token sẵn để config MR automation
- [ x] Chưa có token, tạo sau
- [ ] Không cần MR automation, chỉ dùng local hooks

**Merge Request Settings:**
- [ x] Cần AI comment review findings vào MR
- [ ] Không cần, chỉ check trong pipeline
- [ ] Cần integrate với GitLab Code Quality report

**Câu trả lời của bạn:** _______________

---

### 14. Angular 21 Specific Rules

**Câu hỏi:** Đối với Angular 21, bạn muốn enforce những quy tắc nào?

**Modern Angular Patterns (Angular 21):**
- [ x] **Standalone Components bắt buộc:** Tất cả component phải standalone
- [ x] **inject() thay vì constructor:** Bắt buộc dùng inject() function
- [x ] **Signals cho local state:** Khuyến khích dùng signal() thay vì Subject
- [x ] **OnPush Change Detection:** Bắt buộc cho tất cả components
- [ x] **takeUntilDestroyed() hoặc async pipe:** Bắt buộc cleanup subscriptions
- [x ] **Control Flow Syntax (@if, @for):** Bắt buộc thay thế *ngIf, *ngFor
- [x ] **No HttpClient in Components:** Services only
- [x ] **Input/Output với signals:** input(), output() thay vì @Input/@Output
- [x ] **Strict TypeScript:** No 'any', 'unknown' preferred

**Severity cho từng rule:**
- Standalone Components: [x ] BLOCK [ ] WARNING [ ] INFO
- inject() pattern: [ x] BLOCK [ ] WARNING [ ] INFO
- Signals: [ x] BLOCK [ ] WARNING [ ] INFO
- OnPush: [ x] BLOCK [ ] WARNING [ ] INFO
- RxJS cleanup: [ ] BLOCK [x ] WARNING [ ] INFO
- Control Flow: [ ] BLOCK [x ] WARNING [ ] INFO
- No HttpClient in Component: [ ] BLOCK [x ] WARNING [ ] INFO
- No 'any' type: [ ] BLOCK [x ] WARNING [ ] INFO

**Câu trả lời của bạn (chọn severity cho từng rule):** _______________

---

### 15. Project Naming Conventions

**Câu hỏi:** Dự án có naming convention đặc biệt không?

**Components:**
- [x ] Prefix: `byn-*` (VD: `byn-user-card.component.ts`)
- [ ] Prefix: `app-*` (VD: `app-user-card.component.ts`)
- [ ] No prefix (VD: `user-card.component.ts`)
- [ ] Custom: _______________

**Services:**
- [ x] Suffix: `*Service` (VD: `userService` hoặc `user.service.ts`)
- [ ] No convention
- [ ] Custom: _______________

**Interfaces:**
- [ x] Prefix: `I*` (VD: `IUser`)
- [ ] No prefix (VD: `User`)
- [ ] Custom: _______________

**Files:**
- [x ] Kebab-case: `user-profile.component.ts`
- [ ] PascalCase: `UserProfile.component.ts`
- [ ] Custom: _______________

**Câu trả lời của bạn:** _______________

---

### 16. Library Project (`byn-landing-page`)

**Câu hỏi:** Project có library `byn-landing-page`, cần xử lý như thế nào?

**Library Review:**
- [ x] Review library code giống như app code
- [ ] Library có rules riêng (public API, no internal dependencies)
- [ ] Không review library, chỉ review app

**Library Build:**
- [ ] Build library trước app trong pipeline
- [x ] Build cả 2 độc lập
- [ ] Chỉ build app

**Câu trả lời của bạn:** _______________

---

### 17. SSR (Server-Side Rendering) Considerations

**Câu hỏi:** Project dùng Angular SSR, có yêu cầu đặc biệt không?

**SSR Checks:**
- [ ] Kiểm tra không dùng `window`, `document` trực tiếp
- [ ] Kiểm tra dùng `isPlatformBrowser()` khi cần browser APIs
- [ ] Không check SSR-specific issues
- [ ] Custom checks: _______________

**Câu trả lời của bạn:** _______________

---

### 18. Third-party Libraries Usage

**Câu hỏi:** Có giới hạn việc sử dụng thư viện bên ngoài không?

**Thư viện hiện đang dùng:**
- `@ng-bootstrap/ng-bootstrap`
- `ngx-owl-carousel-o`
- `byn-core`
- `bootstrap`
- `moment`

**Policies:**
- [ ] Cho phép tự do thêm npm packages
- [ ] Cần approval trước khi add dependency
- [ ] Danh sách blacklist: _______________
- [ ] Danh sách whitelist only: _______________
- [ ] Kiểm tra security vulnerabilities (`npm audit`)

**Câu trả lời của bạn:** _______________

---

### 19. Performance Budgets

**Câu hỏi:** Có yêu cầu về performance không?

**Bundle Size:**
- [x ] Không giới hạn
- [ ] Initial bundle < 500KB
- [ ] Initial bundle < 1MB
- [ ] Custom: _______________

**Build Time:**
- [x ] Không giới hạn
- [ ] Production build < 2 phút
- [ ] Production build < 5 phút

**Câu trả lời của bạn:** _______________

---

### 20. Review Report Format

**Câu hỏi:** Bạn muốn review report có format như thế nào?

**Output Format:**
- [x ] Console output (text trong terminal)
- [x ] Markdown file (`review-report.md`)
- [ ] HTML report (visual, có thể mở browser)
- [ ] JSON (machine-readable cho automation)
- [ ] GitLab Code Quality format (native integration)

**Report Detail Level:**
- [ x] Summary only (chỉ số lượng issues)
- [ ] Summary + List issues (file + line number)
- [ ] Full detail (code snippet + suggestion)

**Câu trả lời của bạn:** _______________

---

## ✅ TÓM TẮT CÁC CÂU TRẢ LỜI ĐÃ CÓ

Từ phần trên:
1. ✅ Thời điểm review: **D - Kết hợp** (pre-commit + pre-merge)
2. ✅ Mức độ: **A - Blocking** (nhưng cần làm rõ ở câu 11)
3. ✅ Phạm vi: Build ✓, Angular rules ✓, Unit test ✓ (cần làm rõ: lint, architecture, RxJS)
4. ✅ GitLab: **C - Kết hợp** (Local + CI/CD)
5. ✅ Hooks: fileEdited ✓, preToolUse ✓, postTaskExecution ✓
6. ✅ Xử lý lỗi: **B - Suggest fix**
7. ✅ Báo cáo: Console ✓, File report ✓
8. ✅ Quy tắc riêng: Angular.md cần tạo lại hoàn chỉnh (Angular 21)
9. ✅ Performance: **B - Review toàn bộ**
10. ✅ Branch: `main`, `master`, `feature/*`

---

## 🎯 HÀNH ĐỘNG TIẾP THEO

**Sau khi bạn trả lời các câu 11-20 phía trên, tôi sẽ:**

1. **Tạo cấu trúc folders:**
   ```
   .kiro/
   ├── hooks/
   ├── steering/
   └── scripts/
   .agent/
   ```

2. **Generate files theo thứ tự:**
   - `.kiro/steering/angular.md` (Angular 21 rules với severity levels)
   - `.kiro/hooks/*.json` (3-4 hooks đã config)
   - `.agent/code-reviewer.md` (Agent definition)
   - `.kiro/scripts/check-build.sh` (Build checker)
   - `.kiro/scripts/check-angular-rules.ts` (Angular validator)
   - `.kiro/scripts/generate-review-report.ts` (Report generator)
   - `.gitlab-ci.yml` (CI/CD pipeline)

3. **Test và document:**
   - README cho team
   - Hướng dẫn sử dụng
   - Troubleshooting guide

**Vui lòng điền câu trả lời vào file này (document/questions.md) để tôi build chính xác 100% theo yêu cầu! 🚀**
