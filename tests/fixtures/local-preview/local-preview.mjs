// Protocol fixture for the Obsidian-side launcher. The real renderer is tested separately.
const [title, plan, length] = process.argv.slice(2);
const chunks = [];
process.stdin.on("data", (chunk) => {
  chunks.push(chunk);
  const archive = Buffer.concat(chunks);
  if (archive.length < Number(length)) return;
  if (title === "Unprepared") {
    process.exitCode = 4;
    process.stdin.destroy();
  } else if (title === "Unexpected URL") {
    console.log("https://preview.example/should-not-open");
  } else if (title === "Local title" && plan === "paid" && archive.toString() === "export-zip") {
    console.log("http://127.0.0.1:53834/preview/7ceecdae-19ff-4323-9c03-956429e16bde/");
  } else {
    process.exitCode = 2;
    process.stdin.destroy();
  }
});
