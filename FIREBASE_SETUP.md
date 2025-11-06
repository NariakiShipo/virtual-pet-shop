# Firebase 設置指南

## 📋 前置要求
- Google 帳號
- 現代化的瀏覽器（Chrome, Firefox, Edge, Safari）

## 🚀 步驟一：創建 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 點擊「新增專案」或「Add project」
3. 輸入專案名稱（例如：virtual-pet-shop）
4. 選擇是否啟用 Google Analytics（可選）
5. 點擊「建立專案」

## 🔧 步驟二：設置 Web 應用程式

1. 在 Firebase Console 中，點擊專案概覽頁面的「網頁」圖示（</>）
2. 輸入應用程式暱稱（例如：虛擬寵物商城）
3. **不需要勾選** Firebase Hosting（除非您想使用）
4. 點擊「註冊應用程式」
5. 複製 `firebaseConfig` 物件中的配置資訊

## 📝 步驟三：更新配置

### 方法一：修改 index.html（推薦）

打開 `index.html` 檔案，找到以下部分並替換您的配置：

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",              // 替換成您的 API Key
    authDomain: "YOUR_AUTH_DOMAIN",      // 例如：your-project.firebaseapp.com
    projectId: "YOUR_PROJECT_ID",        // 您的專案 ID
    storageBucket: "YOUR_STORAGE_BUCKET", // 例如：your-project.appspot.com
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 方法二：修改 firebase-config.js

您也可以在 `firebase-config.js` 中更新配置（需要額外的模組系統設定）。

## 🔐 步驟四：啟用 Authentication

1. 在 Firebase Console 左側選單中，點擊「Authentication」
2. 點擊「開始使用」或「Get started」
3. 選擇「登入方式」或「Sign-in method」標籤
4. 啟用「電子郵件/密碼」登入方式：
   - 點擊「電子郵件/密碼」
   - 開啟「啟用」開關
   - 點擊「儲存」

## 💾 步驟五：設置 Firestore Database

1. 在 Firebase Console 左側選單中，點擊「Firestore Database」
2. 點擊「建立資料庫」
3. 選擇「以測試模式啟動」（開發階段使用）
   - **注意：** 測試模式允許所有讀寫，適合開發測試
   - 正式上線前請修改為生產模式的安全規則
4. 選擇資料庫位置（建議選擇 `asia-east1` 台灣或 `asia-northeast1` 日本）
5. 點擊「啟用」

## 🔒 步驟六：設置安全規則（重要）

### 測試階段（目前）

在 Firestore Database 的「規則」標籤中，使用以下規則：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // 只允許用戶讀寫自己的資料
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 生產環境（上線後）

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false; // 不允許刪除用戶資料
    }
  }
}
```

## 🧪 步驟七：測試功能

1. 使用瀏覽器開啟 `index.html`
2. 點擊右上角的個人資料圖示（👤）
3. 註冊一個新帳號
4. 登入後，嘗試加入商品到購物車
5. 重新載入頁面，確認資料有被保存

## 📊 資料結構

### users 集合
```javascript
{
  "userId": {
    displayName: "用戶名稱",
    email: "user@example.com",
    createdAt: "2025-11-06T12:00:00.000Z",
    cartItems: [
      {
        id: "1",
        name: "商品名稱",
        price: 299,
        quantity: 2,
        // ... 其他商品資訊
      }
    ],
    wishlistItems: [
      // 收藏的商品
    ],
    lastUpdated: "2025-11-06T12:30:00.000Z"
  }
}
```

## ⚠️ 注意事項

1. **不要將 Firebase 配置檔案提交到公開的 Git Repository**
   - 雖然 API Key 本身是公開的，但建議使用環境變數或配置檔案
   
2. **設置適當的安全規則**
   - 測試模式的規則會在 30 天後自動停用
   - 務必設置正確的生產環境規則

3. **監控使用量**
   - Firebase 免費方案有使用限制
   - 定期檢查 Firebase Console 的使用量統計

4. **備份資料**
   - 定期匯出 Firestore 資料
   - 使用 Firebase CLI 進行自動化備份

## 🔍 常見問題

### Q: 為什麼註冊/登入沒有反應？
A: 請檢查：
- Firebase 配置是否正確
- Authentication 是否已啟用電子郵件/密碼登入
- 瀏覽器控制台是否有錯誤訊息

### Q: 資料沒有保存到 Firestore？
A: 請檢查：
- Firestore Database 是否已建立
- 安全規則是否正確設定
- 用戶是否已成功登入

### Q: 如何查看儲存的資料？
A: 在 Firebase Console 的 Firestore Database 頁面，可以直接查看和編輯所有文件

## 📚 延伸學習

- [Firebase 官方文件](https://firebase.google.com/docs)
- [Firestore 安全規則](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

## 💡 功能擴展建議

1. **訂單管理**：建立 `orders` 集合儲存訂單歷史
2. **商品評論**：建立 `reviews` 集合儲存用戶評論
3. **即時通知**：使用 Firebase Cloud Messaging
4. **圖片上傳**：使用 Firebase Storage 儲存商品圖片
5. **數據分析**：整合 Firebase Analytics 追蹤用戶行為

---

## ✅ 完成！

設置完成後，您的虛擬寵物商城將支援：
- ✅ 用戶註冊和登入
- ✅ 購物車雲端同步
- ✅ 收藏清單雲端同步
- ✅ 跨裝置資料同步
- ✅ 安全的用戶資料管理

需要幫助？請檢查瀏覽器的開發者工具控制台（F12）查看錯誤訊息。
