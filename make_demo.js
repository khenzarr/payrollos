const { spawnSync } = require("child_process");
const fs   = require("fs");
const path = require("path");

const FF   = "C:\\Users\\mertb\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffmpeg.exe";
const BASE = "C:\\Users\\mertb\\.gemini\\antigravity\\brain\\0a12d136-7055-48fd-aec7-2f820403ca0b";
const FONT = "C\\:/Windows/Fonts/arial.ttf";
const FONTB= "C\\:/Windows/Fonts/arialbd.ttf";
const OUT  = path.join(__dirname, "demo_clips");
const FINAL= path.join(__dirname, "PayrollOS_Demo.mp4");

fs.mkdirSync(OUT, { recursive: true });

const log  = (m) => console.log("\x1b[36m" + m + "\x1b[0m");
const ok   = (m) => console.log("\x1b[32m" + m + "\x1b[0m");
const warn = (m) => console.log("\x1b[33m" + m + "\x1b[0m");
const fail = (m) => console.error("\x1b[31m" + m + "\x1b[0m");

function ff() {
  var args = Array.prototype.slice.call(arguments);
  var r = spawnSync(FF, ["-y"].concat(args), { stdio: ["ignore","pipe","pipe"] });
  if (r.status !== 0) {
    var lines = (r.stderr ? r.stderr.toString() : "").trim().split("\n").slice(-2).join(" | ");
    warn("  note: " + lines.substring(0, 100));
  }
  return r.status === 0;
}

function esc(s) {
  return s.replace(/\\/g,"\\\\").replace(/:/g,"\\:").replace(/'/g,"\u2019").replace(/\|/g,"\\|");
}

function titleCard(line1, line2, outfile, bg, dur) {
  bg  = bg  || "0x050508";
  dur = dur || 3;
  var vf = "drawtext=text='" + esc(line1) + "':fontfile='" + FONTB + "':fontcolor=white:fontsize=52:x=(w-text_w)/2:y=(h-text_h)/2-50," +
           "drawtext=text='" + esc(line2) + "':fontfile='" + FONT  + "':fontcolor=0x6366f1:fontsize=24:x=(w-text_w)/2:y=(h-text_h)/2+65";
  return ff("-f","lavfi","-i","color=c="+bg+":size=1920x1080:rate=30:duration="+dur,"-vf",vf,"-c:v","libx264","-pix_fmt","yuv420p",outfile);
}

function imgClip(img, outfile, dur, label) {
  dur = dur || 4;
  var base = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0a0a0f,setsar=1";
  var vf = label
    ? base + ",drawtext=text='" + esc(label) + "':fontfile='" + FONT + "':fontcolor=0x6366f1:fontsize=19:x=w-text_w-24:y=24:box=1:boxcolor=0x00000099:boxborderw=8"
    : base;
  return ff("-loop","1","-i",img,"-vf",vf,"-t",String(dur),"-c:v","libx264","-pix_fmt","yuv420p","-r","30",outfile);
}

function concat(clips, outfile) {
  var listFile = path.join(OUT, "_list.txt");
  fs.writeFileSync(listFile, clips.map(function(c){ return "file '" + c.replace(/\\/g,"/") + "'"; }).join("\n"));
  return ff("-f","concat","-safe","0","-i",listFile,"-c:v","libx264","-pix_fmt","yuv420p","-r","30","-movflags","+faststart",outfile);
}

log("==> PayrollOS Demo Video Builder");
log("    output: " + FINAL);
console.log();

var clips = [];

log("[1/12] Hook"); var s1=path.join(OUT,"s01_hook.mp4");
titleCard("What if AI could run payroll","without touching private keys?",s1,"0x050508",3); clips.push(s1);

log("[2/12] Problem"); var s2=path.join(OUT,"s02_problem.mp4");
titleCard("Automation + Finance = Security Risk","Private keys in env vars. No policy layer. No guardrails.",s2,"0x100508",3); clips.push(s2);

log("[3/12] Landing"); var s3=path.join(OUT,"s03_landing.mp4");
imgClip(path.join(BASE,"initial_state_1775241395563.png"),s3,2,"PayrollOS  |  Three agents ready"); clips.push(s3);

log("[4/12] Phase 1"); var s4=path.join(OUT,"s04_phase1.mp4");
imgClip(path.join(BASE,"phase1_initial_state_1775242080363.png"),s4,3,"Step 1  |  Run Multi-Agent Payroll"); clips.push(s4);

log("[5/12] Agent logs"); var s5=path.join(OUT,"s05_agent_table.mp4");
imgClip(path.join(BASE,"agent_logs_and_table_1775241409740.png"),s5,4,"Research + Finance + Compliance Agents"); clips.push(s5);

log("[6/12] Agents done"); var s6=path.join(OUT,"s06_agents_done.mp4");
imgClip(path.join(BASE,"phase2_agents_finished_1775242098962.png"),s6,3,"Pipeline complete  |  Awaiting approval"); clips.push(s6);

log("[7/12] Payroll table"); var s7=path.join(OUT,"s07_table.mp4");
imgClip(path.join(BASE,"phase3_payroll_table_scroll_1775242107175.png"),s7,3,"Zara Overflow  |  $2,200 exceeds $2,000 limit"); clips.push(s7);

log("[8/12] Exec start"); var s8=path.join(OUT,"s08_exec_start.mp4");
imgClip(path.join(BASE,"execution_logs_initial_1775241423671.png"),s8,2,"Step 2  |  Execute via OWS"); clips.push(s8);

log("[9/12] Exec full"); var s9=path.join(OUT,"s09_exec_full.mp4");
imgClip(path.join(BASE,"final_execution_log_full_1775241426748.png"),s9,4,"OWS Policy Engine  |  action: DENY"); clips.push(s9);

log("[10/12] Results"); var s10=path.join(OUT,"s10_results.mp4");
imgClip(path.join(BASE,"phase5_execution_results_1775242128174.png"),s10,3,"Transaction blocked by OWS policy engine"); clips.push(s10);

log("[11/12] Insight"); var s11=path.join(OUT,"s11_insight.mp4");
titleCard("No private keys exposed  |  Policy-enforced  |  Agent-driven","Built on Open Wallet Standard (OWS)  |  openwallet.sh",s11,"0x050510",4); clips.push(s11);

log("[12/12] Close"); var s12=path.join(OUT,"s12_close.mp4");
titleCard("PayrollOS","hackathon.openwallet.sh  |  github.com/khenzarr/payrollos",s12,"0x050508",4); clips.push(s12);

console.log();
var missing = clips.filter(function(c){ return !fs.existsSync(c); });
if (missing.length > 0) { fail("ERROR: Missing clips:"); missing.forEach(function(c){ fail("  "+path.basename(c)); }); process.exit(1); }
ok("All " + clips.length + " clips rendered.");

console.log();
log("==> Concatenating...");
var success = concat(clips, FINAL);

if (success && fs.existsSync(FINAL)) {
  var mb = (fs.statSync(FINAL).size/1024/1024).toFixed(1);
  console.log();
  ok("==> DONE: PayrollOS_Demo.mp4 (" + mb + " MB)");
  ok("    " + FINAL);
} else {
  fail("ERROR: Final video not created.");
  process.exit(1);
}
