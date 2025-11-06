// Firebase 配置和初始化
// 請將以下配置替換成您自己的 Firebase 專案配置

export const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// 如何取得 Firebase 配置：
// 1. 前往 https://console.firebase.google.com/
// 2. 建立新專案或選擇現有專案
// 3. 點擊專案設定 > 一般
// 4. 在「您的應用程式」區段中，點擊網頁圖示 (</>)
// 5. 複製 firebaseConfig 物件中的值並貼到上方
