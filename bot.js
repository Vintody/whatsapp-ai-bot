import makeWASocket, {
useMultiFileAuthState,
fetchLatestBaileysVersion,
DisconnectReason
} from "@whiskeysockets/baileys"

import qrcode from "qrcode-terminal"
import P from "pino"

async function startBot(){

const { state, saveCreds } = await useMultiFileAuthState("session")

const { version } = await fetchLatestBaileysVersion()

const sock = makeWASocket({
logger: P({ level: "silent" }),
auth: state,
version,
browser: ["Windows","Chrome","120.0"],
syncFullHistory: true
})

sock.ev.on("creds.update", saveCreds)

sock.ev.on("connection.update", (update)=>{

const { connection, qr, lastDisconnect } = update

if(qr){
console.log("📱 Scan QR ini bro:")
qrcode.generate(qr,{small:true})
}

if(connection === "open"){
console.log("✅ Bot berhasil login")
}

if(connection === "close"){

const shouldReconnect =
lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut

console.log("❌ Koneksi putus")

if(shouldReconnect){
console.log("🔄 mencoba reconnect...")
startBot()
}

}

})

sock.ev.on("messages.upsert", async ({ messages }) => {

const msg = messages[0]

if(!msg.message) return
if(msg.key.fromMe) return

const jid = msg.key.remoteJid
const name = msg.pushName || "Tanpa Nama"

const text =
msg.message.conversation ||
msg.message.extendedTextMessage?.text ||
""

console.log(`${name} : ${text}`)


// ===== COMMAND =====

if(text.toLowerCase() === "sayang"){

await sock.sendMessage(jid,{
text:`apa beb i lagi bobo ( ini yang jawab ai i)`
})

}

if(text === ".ping"){

await sock.sendMessage(jid,{
text:"🏓 pong bro"
})

}

if(text === ".menu"){

await sock.sendMessage(jid,{
text:`
🤖 *BOT MENU*

.ping
.menu
halo

Bot masih simple bro 😎
`
})

}

})

}

startBot()