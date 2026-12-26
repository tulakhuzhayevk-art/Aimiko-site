// Создаёт строку входа в админку. Запуск: node scripts/admin-user.mjs
// Пароль вводится здесь, на экран не выводится и никуда не отправляется: в .env.local попадает только хеш.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

let muted = false;
const output = new Writable({
  write(chunk, _enc, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });
const hidden = async (label) => {
  process.stdout.write(label);
  muted = true;
  const v = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  return v;
};

const name = (await rl.question("Имя для входа: ")).trim();
if (!name || /[:;\s]/.test(name)) {
  console.error("Имя без пробелов, двоеточий и точек с запятой.");
  process.exit(1);
}
const password = await hidden("Пароль (от 12 символов): ");
const again = await hidden("Ещё раз: ");
rl.close();
if (password.length < 12) {
  console.error("Пароль короче 12 символов.");
  process.exit(1);
}
if (password !== again) {
  console.error("Пароли не совпали.");
  process.exit(1);
}

const salt = randomBytes(16);
console.log("\nДобавьте в .env.local на сервере:\n");
console.log(`ADMIN_USERS=${name}:${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("hex")}`);
console.log("\nЕщё один сотрудник: допишите его строку в ADMIN_USERS через «;», ADMIN_SESSION_SECRET не меняйте.");
