# 🤖 AI Code Review System

> Hệ thống review code tự động với AI cho Angular 21

---

## ⚡ Quick Start - 3 Bước

### 1️⃣ Test hệ thống (1 phút)
```bash
# Windows (Git Bash/WSL)
bash .kiro/scripts/test-review-system.sh

# Hoặc dùng npm
npm run review:rules
```

### 2️⃣ Restart Kiro
- Close và reopen workspace
- Hooks sẽ tự động load

### 3️⃣ Test instant review
- Mở file: `src/app/app.component.ts`
- Thêm dòng: `const x: any = 123;`
- **Save (Ctrl+S)**
- 👀 Xem Kiro chat phản hồi!

---

## 📚 Documentation

**Chọn theo nhu cầu của bạn:**

| Vai trò | Tài liệu | Thời gian |
|---------|----------|-----------|
| 🚀 **Mới bắt đầu** | [QUICK_START_REVIEW.md](./QUICK_START_REVIEW.md) | 5 phút |
| 👨‍💻 **Developer** | [.kiro/README.md](./.kiro/README.md) | 30 phút |
| 👔 **Team Lead** | [AI_REVIEW_SYSTEM_COMPLETE.md](./AI_REVIEW_SYSTEM_COMPLETE.md) | 15 phút |
| 🔧 **DevOps** | [.gitlab-ci.yml](./.gitlab-ci.yml) + GitLab docs | 45 phút |
| 📖 **Tổng hợp** | [INDEX.md](./INDEX.md) | Navigation |

---

## 🎯 Tính năng chính

### ✅ Multi-layer Review
- **Layer 1:** Instant review on save (< 5s)
- **Layer 2:** Pre-write validation (AI code)
- **Layer 3:** Post-task full review
- **Layer 4:** Manual full check (build + test)
- **Layer 5:** GitLab CI/CD gate

### ✅ Angular 21 Rules
- **9 CRITICAL rules** (BLOCK merge)
- **6 WARNING rules** (Should fix)
- **Best practices** (Suggestions)

### ✅ Integration
- **Kiro Hooks** - 4 automatic hooks
- **npm scripts** - 4 review commands
- **GitLab CI/CD** - 5-stage pipeline
- **Sample code** - Good & bad examples

---

## 🚀 Commands

```bash
# Quick checks
npm run review:build    # Build check
npm run review:rules    # Rules check
npm run review:report   # Generate report

# Full review
npm run review:full     # All checks

# System test
bash .kiro/scripts/test-review-system.sh
```

---

## 📁 Cấu trúc Files

```
angular-byn/
├── 📄 INDEX.md                      # 👈 Navigation cho all docs
├── 📄 QUICK_START_REVIEW.md         # ⭐ Start here!
├── 📄 AI_REVIEW_SYSTEM_COMPLETE.md  # ⭐ Overview
│
├── 📁 .kiro/
│   ├── README.md                    # Full guide
│   ├── steering/angular.md          # Angular 21 rules
│   ├── hooks/*.json                 # 4 Kiro hooks
│   ├── scripts/*.{sh,ts}            # Validation scripts
│   └── samples/*.ts                 # Code examples
│
├── 📁 .agent/
│   └── code-reviewer.md             # AI agent definition
│
├── 📁 document/
│   ├── implementation-summary.md
│   ├── migration-guide.md           # Angular 17→21
│   ├── plan-ai-agent-review.md
│   └── questions.md
│
└── 📄 .gitlab-ci.yml                # CI/CD pipeline
```

---

## 🎓 Learning Path

### 🌟 Beginner (Day 1 - 30 mins)
1. Read [QUICK_START_REVIEW.md](./QUICK_START_REVIEW.md)
2. Test hooks
3. Run `npm run review:rules`

### 🔥 Intermediate (Week 1 - 3 hours)
1. Study [.kiro/steering/angular.md](./.kiro/steering/angular.md)
2. Review samples in `.kiro/samples/`
3. Practice fixing violations

### 🚀 Advanced (Month 1 - ongoing)
1. Read [document/migration-guide.md](./document/migration-guide.md)
2. Setup GitLab CI/CD
3. Contribute improvements

---

## ✅ System Status

**Files Created:** 25+ files  
**Hooks:** 4 active  
**Scripts:** 4 executable  
**Rules:** 15 enforced  
**Status:** ✅ **PRODUCTION READY**

---

## 🐛 Troubleshooting

**Hook không chạy?**
```bash
# Restart Kiro
# Check hooks exist
ls .kiro/hooks/
```

**Script báo lỗi?**
```bash
# Install ts-node nếu chưa có
npm install -g ts-node

# Reinstall dependencies
npm install
```

**Build fail?**
```bash
# Clear cache
rm -rf node_modules .angular
npm install
npm run build
```

**Xem thêm:** [.kiro/README.md#troubleshooting](./.kiro/README.md)

---

## 📊 Success Metrics

**After 1 month:**
- ✅ 90%+ standalone components
- ✅ 50% reduction in build failures
- ✅ 60% faster code review

**After 3 months:**
- ✅ 100% Angular 21 compliance
- ✅ 80%+ test coverage
- ✅ Team satisfaction ≥ 8/10

---

## 🤝 Contributing

**Báo lỗi:**
1. Check [.kiro/README.md](./.kiro/README.md)
2. Run test script
3. Contact team lead

**Đề xuất cải tiến:**
1. Tạo issue với tag `enhancement`
2. Describe use case
3. Propose solution

---

## 📞 Support

**Documentation:** [INDEX.md](./INDEX.md)  
**Quick Start:** [QUICK_START_REVIEW.md](./QUICK_START_REVIEW.md)  
**Full Guide:** [.kiro/README.md](./.kiro/README.md)

**Test System:**
```bash
bash .kiro/scripts/test-review-system.sh
```

---

## 🎉 Next Steps

**Ngay bây giờ:**
1. ✅ Run: `bash .kiro/scripts/test-review-system.sh`
2. ✅ Restart Kiro
3. ✅ Test hooks by saving a file

**Tuần này:**
4. ✅ Read documentation
5. ✅ Train team (2-hour workshop)
6. ✅ Setup GitLab CI

**Tháng này:**
7. ✅ Monitor metrics
8. ✅ Gather feedback
9. ✅ Plan Angular 21 migration

---

**Version:** 1.0.0  
**Created:** 2026-06-20  
**Status:** Production Ready ✅

---

**🚀 Start coding with AI-powered reviews! 🚀**

_For complete navigation, see [INDEX.md](./INDEX.md)_
