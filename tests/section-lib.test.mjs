// Section helpers unit tests (B5) — run with: node tests/section-lib.test.mjs
import { hideSection, showSection, editSectionText } from "../scripts/lib/control-plane-lib.mjs";
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;

const ok = (name, cond) => {
  if (cond) pass++;
  else {
    fail++;
    console.log("FAIL:", name);
  }
};

try {
  const html = readFileSync("public/therapists/anjali-gupta/index.html", "utf8");
  
  // Test hide/unhide round-trip on view-home
  const hid = hideSection(html, "view-home");
  ok("hideSection finds and wraps view-home", hid !== null);
  
  if (hid) {
    ok("wrap contains markers", hid.html.includes("NN_SECTION_HIDDEN_START:view-home") && hid.html.includes("NN_SECTION_HIDDEN_END"));
    
    // Show it back
    const shw = showSection(hid.html, "view-home");
    ok("showSection removes wrap", shw !== null);
    
    if (shw) {
      // Round-trip check: original HTML == after show
      // Note: whitespace may differ slightly due to trimming, so we compare normalized
      const norm = (s) => s.replace(/\s+/g, " ").trim();
      const rtSame = norm(html) === norm(shw.html);
      ok("round-trip preserves HTML content", rtSame);
      
      // Hide again and test text edit
      const hid2 = hideSection(shw.html, "view-home");
      if (hid2) {
        // Try editing text inside (find a simple word like "Practice")
        const edited = editSectionText(hid2.html, "view-home", "The Practice", "The Updated Practice");
        ok("editSectionText works on hidden section", edited !== null);
      }
    }
  }
  
  // Test hiding non-existent section
  const hidNon = hideSection(html, "non-existent-section");
  ok("hideSection returns null for missing section", hidNon === null);
  
} catch (e) {
  console.error("Test error:", e.message);
  process.exit(1);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
