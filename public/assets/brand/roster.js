/* Template for public/assets/brand/roster.js — rendered by scripts/sync-manifest.mjs. */
(function () {
  "use strict";
  var ROSTER = [{"sub":"anjali","name":"Dr. Anjali Gupta","tagline":"The Long Practice","specialty":"Clinical Psychologist (PhD) · Hazratganj, Lucknow"},{"sub":"aprajita","name":"Dr. Aprajita Khanna","tagline":"Aarohan Mental Health","specialty":"Clinical Psychologist (RCI) · Sector 31, Noida"},{"sub":"deepak","name":"Dr. Deepak Nandvanshi","tagline":"The Workshop","specialty":"CBT Psychologist & Corporate Coach · Lucknow"},{"sub":"deepali","name":"Ms. Deepali Srivastava","tagline":"Anubhuti Counselling Center","specialty":"Counselling Psychologist · Aliganj, Lucknow"},{"sub":"geeta","name":"Ms. Geeta Pande","tagline":"The Weather Report","specialty":"Stress, Anger & Career Counselling · Noida"},{"sub":"kajal","name":"Ms. Kajal Sharma","tagline":"Two Chairs","specialty":"Clinical Psychologist · GK-1, Delhi"},{"sub":"mehak","name":"Mehak Arora","tagline":"The Parent's Field Guide","specialty":"Child & Adolescent Psychology · Gurugram"},{"sub":"namrata","name":"Mrs. Namrata Singh","tagline":"Hello Psychologist","specialty":"Child & Career Counselling · Lucknow"},{"sub":"neha","name":"Dr. Neha Nakra","tagline":"The Clear Picture","specialty":"Psychometric Assessment · Apollo, Noida"},{"sub":"preeti","name":"Dr. Preeti Upadhyaya","tagline":"A Personal Commitment","specialty":"Psychologist · Gomti Nagar, Lucknow"},{"sub":"priyanka","name":"Dr. Priyanka Srivastava","tagline":"Mind Mappers","specialty":"Mind Mappers Clinic · Noida"},{"sub":"sadaf","name":"Ms. Sadaf Rais","tagline":"The First Good Hour","specialty":"Assessment-led Practice · GK-1, Delhi"},{"sub":"sarita","name":"Dr. Sarita Chauhan","tagline":"The Kitchen-Garden of Health","specialty":"Health Psychologist · Noida"},{"sub":"shireen","name":"Ms. Shireen Dargan","tagline":"The Rehearsal Room","specialty":"Drama & Movement Therapy · Gurugram"},{"sub":"shreya","name":"Ms. Shreya Tyagi","tagline":"The Body Speaks First","specialty":"Dance-Movement Therapy · Noida"},{"sub":"tanya","name":"Dr. Tanya Dixit","tagline":"The Colour of Feeling","specialty":"Counselling & Art Therapy · Lucknow"},{"sub":"vineeta","name":"Vineeta Motiani","tagline":"Built for busy minds","specialty":"Clinical Psychologist (RCI) · Gurugram"},{"sub":"arati-bhatt","name":"Dr. Arati Bhatt","tagline":"Psychologist / Counselor","specialty":"Psychologist / Counselor · Noida"},{"sub":"surabhi-sengar","name":"Ms. Surabhi Sengar","tagline":"Psychologist / Counselor","specialty":"Psychologist / Counselor · —"},{"sub":"nimesh-g-desai","name":"Dr. Nimesh G Desai","tagline":"Psychiatrist","specialty":"Psychiatrist · —"},{"sub":"bridal-makeup-artist","name":"Bridal Makeup Artist (Delhi)","tagline":"Freelance Makeup Artist","specialty":"Freelance Makeup Artist · Delhi"},{"sub":"bridal-party-makeup-artist","name":"Bridal & Party Makeup Artist (Delhi)","tagline":"Freelance Makeup Artist","specialty":"Freelance Makeup Artist · Delhi"},{"sub":"delhi-makeup-artist","name":"Delhi Makeup Artist","tagline":"Freelance Makeup Artist","specialty":"Freelance Makeup Artist · Delhi"},{"sub":"ncr-by-namrata-purohit-delhi","name":"NCR by Namrata Purohit","tagline":"Pilates Instructor","specialty":"Pilates Instructor · Delhi"},{"sub":"tattoo-studio-artist-in-delhi-ncr-india","name":"Devil'z Tattoooz","tagline":"Tattoo Artist","specialty":"Tattoo Artist · Delhi NCR"}];
  var list = document.getElementById("roster-list");
  if (!list) return;
  ROSTER.forEach(function (t) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "https://" + t.sub + ".nanonetes.com";
    var top = document.createElement("span");
    top.className = "r-top";
    var name = document.createElement("span");
    name.className = "r-name";
    name.textContent = t.name;
    var url = document.createElement("span");
    url.className = "r-url";
    url.textContent = t.sub + ".nanonetes.com";
    top.appendChild(name);
    top.appendChild(url);
    var sub = document.createElement("span");
    sub.className = "r-sub";
    sub.textContent = t.tagline + " — " + t.specialty;
    a.appendChild(top);
    a.appendChild(sub);
    li.appendChild(a);
    list.appendChild(li);
  });
})();
