# 虛擬寵物商城 - Firebase 整合版

## 🎉 新功能

### ✨ 用戶系統
- **註冊帳號**：使用 Email 和密碼註冊
- **登入/登出**：安全的用戶認證
- **個人資料**：顯示登入用戶名稱

### ☁️ 雲端同步
- **購物車同步**：登入後購物車資料自動同步到雲端
- **收藏清單同步**：收藏的商品保存在雲端
- **跨裝置存取**：在任何裝置登入都能看到相同資料

### 🔐 資料安全
- Firebase Authentication 保護用戶資料
- Firestore 安全規則確保資料隔離
- 未登入時資料保存在本地 localStorage

## 🚀 快速開始

### 1. 設置 Firebase（必須）

請參考 `FIREBASE_SETUP.md` 完整設置指南，或快速步驟：

1. 前往 https://console.firebase.google.com/
2. 建立新專案
3. 啟用 Authentication（電子郵件/密碼）
4. 建立 Firestore Database
5. 複製配置到 `index.html` 中的 `firebaseConfig`

### 2. 開啟網站

使用瀏覽器直接開啟 `index.html` 或使用本地伺服器：

```bash
# Python 3
python -m http.server 8000

# Node.js (需安裝 http-server)
npx http-server

# VS Code Live Server 擴充功能
# 右鍵點擊 index.html > Open with Live Server
```

### 3. 開始使用

1. **瀏覽商品**：無需登入即可瀏覽
2. **註冊帳號**：點擊右上角個人圖示 👤
3. **加入購物車**：登入後加入商品
4. **資料同步**：關閉後重新開啟，資料仍然保留

## 📱 功能說明

### 登入 vs 未登入

| 功能 | 未登入 | 已登入 |
|------|--------|--------|
| 瀏覽商品 | ✅ | ✅ |
| 加入購物車 | ✅ (本地) | ✅ (雲端) |
| 收藏商品 | ✅ (本地) | ✅ (雲端) |
| 結帳 | ❌ | ✅ |
| 跨裝置同步 | ❌ | ✅ |

### 資料儲存位置

- **未登入**：資料保存在瀏覽器 localStorage（清除瀏覽器資料會遺失）
- **已登入**：資料保存在 Firebase Firestore（永久保存，跨裝置同步）

## 🔧 程式碼變更

### 主要修改

1. **index.html**
   - 新增 Firebase SDK 引用
   - 新增登入/註冊模態框
   - Firebase 初始化代碼

2. **script.js**
   - 新增 Firebase 認證函數
   - 新增 Firestore 資料同步
   - 更新購物車/收藏清單保存邏輯
   - 新增用戶狀態管理

3. **styles.css**
   - 新增模態框樣式
   - 新增表單樣式
   - 新增認證相關 UI 樣式

## 🎯 使用範例

### 註冊新用戶
```
1. 點擊右上角 👤 圖示
2. 切換到「註冊」標籤
3. 填寫：
   - 姓名：張小明
   - Email：user@example.com
   - 密碼：至少 6 位
4. 點擊「註冊」
5. 註冊成功後自動登入
```

### 購物流程
```
1. 登入帳號
2. 瀏覽商品並加入購物車
3. 點擊右上角購物車圖示 🛒
4. 調整商品數量
5. 點擊「前往結帳」（開發中）
```

### 同步測試
```
1. 在電腦 A 登入並加入商品
2. 在電腦 B 用相同帳號登入
3. 購物車和收藏清單會自動同步
```

## ⚙️ 技術架構

### Frontend
- HTML5 + CSS3
- Vanilla JavaScript (ES6+)
- Firebase SDK 10.7.1

### Backend (Firebase)
- **Authentication**: 用戶認證
- **Firestore**: NoSQL 資料庫
- **Security Rules**: 資料安全規則

### 資料流程
```
用戶操作 → JavaScript 函數
         ↓
    saveUserData()
         ↓
   檢查登入狀態
         ↓
已登入 → Firebase Firestore → 雲端同步
未登入 → localStorage → 本地儲存
```

## 🐛 疑難排解

### 問題：註冊/登入沒反應
**解決方案**：
1. 按 F12 開啟開發者工具
2. 查看 Console 標籤的錯誤訊息
3. 確認 Firebase 配置是否正確
4. 確認 Authentication 已啟用

### 問題：資料沒有同步
**解決方案**：
1. 確認已成功登入
2. 檢查 Firestore Database 是否已建立
3. 檢查安全規則是否正確
4. 查看瀏覽器 Console 的錯誤訊息

### 問題：CORS 錯誤
**解決方案**：
- 使用本地伺服器而非直接開啟 HTML 檔案
- 或在 Chrome 使用：`--allow-file-access-from-files` 參數

## 📊 後續開發建議

### 短期功能
- [ ] 完整的結帳流程
- [ ] 訂單歷史記錄
- [ ] 個人資料編輯頁面
- [ ] 商品搜尋功能

### 中期功能
- [ ] 商品評論系統
- [ ] 優惠券/折扣碼
- [ ] 多種付款方式
- [ ] Email 驗證

### 長期功能
- [ ] 商品推薦演算法
- [ ] 即時客服聊天
- [ ] 會員等級制度
- [ ] 社群分享功能

## 📝 授權

此專案為教學示範用途，可自由使用和修改。

## 🤝 貢獻

歡迎提出問題和改進建議！

---

**開發日期**: 2025-11-06  
**版本**: 2.0.0 (Firebase 整合版)  
**作者**: Virtual Pet Shop Team
