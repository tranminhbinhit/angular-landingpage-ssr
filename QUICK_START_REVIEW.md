# 🚀 Quick Start: AI Code Review System

**5 phút để bắt đầu sử dụng hệ thống review tự động!**

---

## ✅ Bước 1: Restart Kiro (2 phút)

Để load hooks mới:

1. Close Kiro
2. Reopen workspace
3. Wait for hooks to initialize

**Verify:** Check Kiro sidebar → Hooks section → Should see 4 hooks

---

## ✅ Bước 2: Test Instant Review (1 phút)

1. Mở file: `src/app/app.component.ts`
2. Thêm dòng này:
   ```typescript
   const test: any = 123; // ❌ This will trigger warning
   ```
3. **Save file (Ctrl+S)**
4. ⏳ Wait 2-3 seconds
5. 👀 Xem Kiro chat → AI sẽ báo lỗi "Avoid any type"

**Expected output:**
```
⚠️ WARNING: Avoid any Type
- Line X: Using "any" type
- Fix: Define proper interface or use unknown
```

---

## ✅ Bước 3: Test Manual Review (2 phút)

### Option A: Via npm script (Recommended)
```bash
npm run review:rules
```

### Option B: Via Kiro UI
1. Kiro sidebar → Hooks
2. Find "Manual Full Review"
3. Click "Run Hook" button
4. Wait for build + test to complete

**Expected output:**
- Build status
- Test results
- Rule violations (if any)

---

## 📝 Common Commands

```bash
# Quick checks
npm run review:build    # Check if build passes
npm run review:rules    # Check Angular 21 rules
npm run review:report   # Generate full report

# Full review before commit
npm run review:full     # Build + Rules + Report

# Or individual commands
npm run build           # Build only
npm run test            # Test only
```

---

## 🎯 Workflow mẫu

### Khi code tính năng mới:

```bash
# 1. Create branch
git checkout -b feature/user-management

# 2. Write code
# → Kiro hooks auto-review on save

# 3. Before commit
npm run review:full

# 4. If pass → Commit
git add .
git commit -m "feat: add user management"

# 5. Push
git push origin feature/user-management
```

### Khi fix bug:

```bash
# 1. Reproduce bug
# 2. Write fix
# 3. Save → Auto review
# 4. npm run test
# 5. If pass → Commit
```

---

## ⚠️ Nếu có lỗi

### Build fail
```bash
npm install          # Reinstall dependencies
npm run build        # Try again
```

### Test fail
```bash
npm run test         # See which tests fail
# Fix tests
npm run test         # Retry
```

### Rules fail
```bash
npm run review:rules # See violations
# Fix code
npm run review:rules # Verify fixed
```

---

## 🔧 Tùy chỉnh nhanh

### Tắt instant review (nếu gây phiền):
```bash
# Rename file
mv .kiro/hooks/file-save-review.json .kiro/hooks/file-save-review.json.disabled
```

### Bật lại:
```bash
mv .kiro/hooks/file-save-review.json.disabled .kiro/hooks/file-save-review.json
```

### Thay đổi timeout:
Edit `.kiro/hooks/manual-full-review.json`:
```json
{
  "then": {
    "timeout": 600  // Change to 10 minutes
  }
}
```

---

## 📚 Chi tiết hơn?

- **Full guide:** `.kiro/README.md`
- **Rules chi tiết:** `.kiro/steering/angular.md`
- **Implementation:** `document/implementation-summary.md`

---

## 🆘 Troubleshooting

**Hook không chạy?**
→ Restart Kiro, check hooks folder exists

**Script báo lỗi `ts-node not found`?**
→ Run: `npm install -g ts-node`

**Build mất quá lâu?**
→ Increase timeout trong hook config

**Quá nhiều warnings?**
→ Normal cho codebase cũ, fix dần dần

---

**🎉 Done! Bây giờ bạn đã sẵn sàng code với AI review tự động!**

_Last updated: 2026-06-20_
