const express = require("express");
const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");

const app = express();
const PORT = 3000;

// ===== GANTI TOKEN DI SINI =====
const TOKEN = "8620177478:AAG7tV9XZtgQrsboK-QTB0sjKn3zmdzepKw";

const bot = new TelegramBot(TOKEN, { polling: true });

let data = [];
let userState = {};

// ===== LOAD DATA JIKA ADA =====
if (fs.existsSync("data.json")) {
  data = JSON.parse(fs.readFileSync("data.json"));
}

// ===== BOT TELEGRAM INTERAKTIF =====
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Mulai input
  if (text === "/add") {
    userState[chatId] = { step: "nama" };
    bot.sendMessage(chatId, "Masukkan nama:");
    return;
  }

  // Input nama
  if (userState[chatId]?.step === "nama") {
    userState[chatId].nama = text;
    userState[chatId].step = "pesan";
    bot.sendMessage(chatId, "Masukkan pesan:");
    return;
  }

  // Input pesan
  if (userState[chatId]?.step === "pesan") {
    const newData = {
      id: Date.now(),
      nama: userState[chatId].nama,
      pesan: text,
      tanggal: new Date().toLocaleString(),
    };

    data.push(newData);
    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));

    delete userState[chatId];

    bot.sendMessage(chatId, "✅ Data berhasil disimpan!");
    return;
  }

  // Default command
  if (text === "/start") {
    bot.sendMessage(
      chatId,
      "🤖 Bot Aktif!\n\nKetik /add untuk menambahkan data."
    );
  }
});

// ===== API DATA =====
app.get("/api/data", (req, res) => {
  res.json(data);
});

// ===== WEB TABEL =====
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Data Bot</title>
<style>
body { font-family: Arial; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid black; padding: 8px; text-align: center; }
th { background: #f2f2f2; }
</style>
</head>
<body>

<h2>Data Masuk Dari Telegram</h2>

<table>
<thead>
<tr>
<th>ID</th>
<th>Nama</th>
<th>Pesan</th>
<th>Tanggal</th>
</tr>
</thead>
<tbody id="tabel"></tbody>
</table>

<script>
fetch("/api/data")
.then(res => res.json())
.then(result => {
  localStorage.setItem("dataku", JSON.stringify(result));
  tampilkan();
});

function tampilkan(){
  const data = JSON.parse(localStorage.getItem("dataku")) || [];
  const tbody = document.getElementById("tabel");
  tbody.innerHTML = "";
  data.forEach(item=>{
    tbody.innerHTML += \`
      <tr>
        <td>\${item.id}</td>
        <td>\${item.nama}</td>
        <td>\${item.pesan}</td>
        <td>\${item.tanggal}</td>
      </tr>
    \`;
  });
}
</script>

</body>
</html>
`);
});

// ===== JALANKAN SERVER =====
app.listen(PORT, () => {
  console.log("Server jalan di http://localhost:" + PORT);
});
