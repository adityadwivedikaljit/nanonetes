/* Template for public/assets/brand/roster.js — rendered by scripts/sync-manifest.mjs. */
(function () {
  "use strict";
  var ROSTER = [{"sub":"anjali","name":"Dr. Anjali Gupta","tagline":"The Long Practice","specialty":"Clinical Psychologist (PhD) · Hazratganj, Lucknow"},{"sub":"aprajita","name":"Dr. Aprajita Khanna","tagline":"Aarohan Mental Health","specialty":"Clinical Psychologist (RCI) · Sector 31, Noida"},{"sub":"deepak","name":"Dr. Deepak Nandvanshi","tagline":"The Workshop","specialty":"CBT Psychologist & Corporate Coach · Lucknow"},{"sub":"deepali","name":"Ms. Deepali Srivastava","tagline":"Anubhuti Counselling Center","specialty":"Counselling Psychologist · Aliganj, Lucknow"},{"sub":"geeta","name":"Ms. Geeta Pande","tagline":"The Weather Report","specialty":"Stress, Anger & Career Counselling · Noida"},{"sub":"kajal","name":"Ms. Kajal Sharma","tagline":"Two Chairs","specialty":"Clinical Psychologist · GK-1, Delhi"},{"sub":"mehak","name":"Mehak Arora","tagline":"The Parent's Field Guide","specialty":"Child & Adolescent Psychology · Gurugram"},{"sub":"namrata","name":"Mrs. Namrata Singh","tagline":"Hello Psychologist","specialty":"Child & Career Counselling · Lucknow"},{"sub":"neha","name":"Dr. Neha Nakra","tagline":"The Clear Picture","specialty":"Psychometric Assessment · Apollo, Noida"},{"sub":"preeti","name":"Dr. Preeti Upadhyaya","tagline":"A Personal Commitment","specialty":"Psychologist · Gomti Nagar, Lucknow"},{"sub":"priyanka","name":"Dr. Priyanka Srivastava","tagline":"Mind Mappers","specialty":"Mind Mappers Clinic · Noida"},{"sub":"sadaf","name":"Ms. Sadaf Rais","tagline":"The First Good Hour","specialty":"Assessment-led Practice · GK-1, Delhi"},{"sub":"sarita","name":"Dr. Sarita Chauhan","tagline":"The Kitchen-Garden of Health","specialty":"Health Psychologist · Noida"},{"sub":"shireen","name":"Ms. Shireen Dargan","tagline":"The Rehearsal Room","specialty":"Drama & Movement Therapy · Gurugram"},{"sub":"shreya","name":"Ms. Shreya Tyagi","tagline":"The Body Speaks First","specialty":"Dance-Movement Therapy · Noida"},{"sub":"tanya","name":"Dr. Tanya Dixit","tagline":"The Colour of Feeling","specialty":"Counselling & Art Therapy · Lucknow"},{"sub":"vineeta","name":"Vineeta Motiani","tagline":"Built for busy minds","specialty":"Clinical Psychologist (RCI) · Gurugram"},{"sub":"udayan-mental-health","name":"Udayan Mental Health","tagline":"Psychiatry · confidential care","specialty":"Psychiatry · Greater Kailash, New Delhi"},{"sub":"dr-megha","name":"Dr. Megha","tagline":"Wellness counselling","specialty":"Counselling psychologist · Noida"},{"sub":"aarushi","name":"Dr. Aarushi Dewan","tagline":"Clinical psychologist, Lajpat Nagar & Gurugram","specialty":"Depression, anxiety, trauma, couples"},{"sub":"owais","name":"Dr. Owais Akram Farooqui","tagline":"Clinical psychologist, 26 years · Noida","specialty":"Clinical psychology, Pathfinders Clinic"},{"sub":"vijayta","name":"Ms. Vijayta Jagnani","tagline":"Counselling psychologist · Noida","specialty":"Counselling psychology, Haal Chaal Clinic"},{"sub":"pinky","name":"Dr. Pinky Goswami","tagline":"Psychologist · 28 years · Gurgaon","specialty":"Clinical, corporate training, developmental work"},{"sub":"shilpa","name":"Dr. Shilpa Gupta","tagline":"Therapist & EFT trainer · GK Enclave, New Delhi","specialty":"EFT, trauma-informed therapy, relationships"},{"sub":"archana","name":"Dr. Archana Krishna","tagline":"Clinical & organisational psychologist · Gurgaon","specialty":"Clinical psychology, organisational work, training"},{"sub":"harshmeet","name":"Harshmeet Kaur (PhD)","tagline":"Counselling psychologist · GK Part 2, Delhi","specialty":"Counselling psychology"},{"sub":"kavita","name":"Dr. Kavita Dhingra","tagline":"Child & clinical psychologist · Lucknow","specialty":"Child psychology, clinical psychology"},{"sub":"megha-psych","name":"Dr. Megha Psych","tagline":"Counselling psychologist — demonstration site","specialty":"Counselling psychology"},{"sub":"rachna","name":"Dr. Rachna Khanna Singh","tagline":"The Mind & Wellness Studio","specialty":"Holistic mental health & relationships · GK-1, New Delhi"},{"sub":"psychline","name":"PsychLine","tagline":"Someone picks up","specialty":"Online therapy & counselling · Psychline India Pvt Ltd · across India"}];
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
