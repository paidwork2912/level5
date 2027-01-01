import bcrypt from "bcryptjs";
import { stdin, stdout } from "node:process";

function readPassword() {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password is not echoed.");
  }
  return new Promise((resolve, reject) => {
    let password = "";
    const finish = (error) => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
      if (error) reject(error);
      else resolve(password);
    };
    const onData = (chunk) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\u0003" || char === "\u0004") return finish(new Error("Password entry cancelled."));
        if (char === "\r" || char === "\n") return finish();
        if (char === "\u007f" || char === "\b") password = password.slice(0, -1);
        else if (char >= " " && char !== "\u007f") password += char;
      }
    };
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
    stdout.write("Enter the admin password (input hidden): ");
  });
}

try {
  const password = await readPassword();
  if (password.length < 14) throw new Error("Use at least 14 characters.");
  if (Buffer.byteLength(password, "utf8") > 72) throw new Error("Use no more than 72 UTF-8 bytes (bcrypt limit).");
  console.log(await bcrypt.hash(password, 12));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  stdin.pause();
}
