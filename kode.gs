/**
 * GOOGLE APPS SCRIPT BACKEND
 * Salin seluruh kode ini ke dalam proyek Google Apps Script Anda (pada file Code.gs)
 */

function doGet() {
  return HtmlService.createTemplateFromFile('Petualangan_Angka_Math_Game')
      .evaluate()
      .setTitle('Petualangan Angka: Penjelajah Cilik Matematika')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

// Mendapatkan atau membuat sheet rekap secara otomatis
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Skor_Siswa");
  if (!sheet) {
    sheet = ss.insertSheet("Skor_Siswa");
    sheet.appendRow(["Tanggal", "Nama Siswa", "Skor Akhir", "Level Terakhir"]);
    
    // Memberikan style profesional pada header sheet
    sheet.getRange(1, 1, 1, 4)
         .setFontWeight("bold")
         .setBackground("#10b981")
         .setFontColor("white")
         .setHorizontalAlignment("center");
         
    sheet.setColumnWidth(1, 180);
    sheet.setColumnWidth(2, 150);
    sheet.setColumnWidth(3, 100);
    sheet.setColumnWidth(4, 150);
  }
  return sheet;
}

// Menyimpan skor baru yang dikirim oleh siswa
function saveScore(playerName, score, lastLevel) {
  try {
    const sheet = getSheet();
    const date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    sheet.appendRow([date, playerName, score, "Level " + lastLevel]);
    return { success: true };
  } catch (e) {
    return { success: false, error: e.toString() };
  }
}

// Konfigurasi Akun Guru (Silakan ganti sesuai kebutuhan Anda)
const TEACHER_USER = "guru123";
const TEACHER_PASS = "matematika5";

// Autentikasi Login Guru
function authenticateTeacher(username, password) {
  return (username === TEACHER_USER && password === TEACHER_PASS);
}

// Mengambil seluruh data nilai untuk ditampilkan di Dashboard Guru
function getScoresData(username, password) {
  if (!authenticateTeacher(username, password)) {
    throw new Error("Akses Ditolak: Kredensial tidak valid.");
  }
  
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  const rows = data.slice(1); // Potong bagian header
  
  // Format data menjadi JSON object untuk dibaca Javascript frontend
  return rows.map(row => {
    return {
      timestamp: row[0] ? row[0].toString() : "",
      name: row[1] || "Tanpa Nama",
      score: row[2] !== "" ? row[2] : 0,
      level: row[3] || "Level 1"
    };
  }).reverse(); // Urutkan dari yang paling baru masuk ke spreadsheet
}

// Menghapus database skor siswa (Melalui tombol di Dashboard Guru)
function clearScoresData(username, password) {
  if (!authenticateTeacher(username, password)) {
    throw new Error("Akses Ditolak.");
  }
  const sheet = getSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  return { success: true };
}
