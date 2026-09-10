/* Template for public/assets/brand/roster.js — rendered by scripts/sync-manifest.mjs. */
(function () {
  "use strict";
  var ROSTER = [{"sub":"anjali","name":"Dr. Anjali Gupta","tagline":"The Long Practice","specialty":"Clinical Psychologist (PhD) · Hazratganj, Lucknow"},{"sub":"aprajita","name":"Dr. Aprajita Khanna","tagline":"Aarohan Mental Health","specialty":"Clinical Psychologist (RCI) · Sector 31, Noida"},{"sub":"deepak","name":"Dr. Deepak Nandvanshi","tagline":"The Workshop","specialty":"CBT Psychologist & Corporate Coach · Lucknow"},{"sub":"deepali","name":"Ms. Deepali Srivastava","tagline":"Anubhuti Counselling Center","specialty":"Counselling Psychologist · Aliganj, Lucknow"},{"sub":"geeta","name":"Ms. Geeta Pande","tagline":"The Weather Report","specialty":"Stress, Anger & Career Counselling · Noida"},{"sub":"kajal","name":"Ms. Kajal Sharma","tagline":"Two Chairs","specialty":"Clinical Psychologist · GK-1, Delhi"},{"sub":"mehak","name":"Mehak Arora","tagline":"The Parent's Field Guide","specialty":"Child & Adolescent Psychology · Gurugram"},{"sub":"namrata","name":"Mrs. Namrata Singh","tagline":"Hello Psychologist","specialty":"Child & Career Counselling · Lucknow"},{"sub":"neha","name":"Dr. Neha Nakra","tagline":"The Clear Picture","specialty":"Psychometric Assessment · Apollo, Noida"},{"sub":"preeti","name":"Dr. Preeti Upadhyaya","tagline":"A Personal Commitment","specialty":"Psychologist · Gomti Nagar, Lucknow"},{"sub":"priyanka","name":"Dr. Priyanka Srivastava","tagline":"Mind Mappers","specialty":"Mind Mappers Clinic · Noida"},{"sub":"sadaf","name":"Ms. Sadaf Rais","tagline":"The First Good Hour","specialty":"Assessment-led Practice · GK-1, Delhi"},{"sub":"sarita","name":"Dr. Sarita Chauhan","tagline":"The Kitchen-Garden of Health","specialty":"Health Psychologist · Noida"},{"sub":"shireen","name":"Ms. Shireen Dargan","tagline":"The Rehearsal Room","specialty":"Drama & Movement Therapy · Gurugram"},{"sub":"shreya","name":"Ms. Shreya Tyagi","tagline":"The Body Speaks First","specialty":"Dance-Movement Therapy · Noida"},{"sub":"tanya","name":"Dr. Tanya Dixit","tagline":"The Colour of Feeling","specialty":"Counselling & Art Therapy · Lucknow"},{"sub":"vineeta","name":"Vineeta Motiani","tagline":"Built for busy minds","specialty":"Clinical Psychologist (RCI) · Gurugram"},{"sub":"ask-your-diet","name":"Ask Your Diet","tagline":"Nanonetes preview","specialty":" demonstration site — pending confirmation"},{"sub":"bombay-bake-house","name":"Bombay Bake House","tagline":"100% eggless desserts","specialty":"Home bakery · Khar West, Mumbai"},{"sub":"designs-by-sanvi","name":"Designs by Sanvi","tagline":"Luxury interiors · since 2012 · 700+ projects","specialty":"Interior design house · Gurgaon"},{"sub":"fit-with-nikita","name":"Fit with Nikita","tagline":"Habit-first health coaching","specialty":"FWN Health & Wellbeing · South Delhi"},{"sub":"grace-by-priyanka","name":"Grace by Priyanka","tagline":"Quiet-luxury makeup · 5.0 rated","specialty":"Bridal & occasion makeup · Delhi"},{"sub":"magic-dust-by-anukriti","name":"Magic Dust by Anukriti","tagline":"Luxury bridal · 500+ brides","specialty":"Bridal makeup · Delhi NCR & worldwide"},{"sub":"makeup-by-priya-sharma","name":"Makeup By Priya Sharma","tagline":"Nanonetes preview","specialty":" demonstration site — pending confirmation"},{"sub":"the-home-cake-studio","name":"The Home Cake Studio","tagline":"Nanonetes preview","specialty":" demonstration site — pending confirmation"},{"sub":"the-bakers-box","name":"The Baker's Box","tagline":"100% eggless patisserie","specialty":"Custom cakes & desserts · Thane West, Mumbai"},{"sub":"priya-rawat-fitness","name":"Priya Rawat — Personal Trainer","tagline":"Women-first strength & fat loss","specialty":"Fitness coaching · Delhi NCR"},{"sub":"glow-by-shweta","name":"Glow by Shweta","tagline":"Founding-client slots · Delhi NCR","specialty":"Makeup & hairstyling"},{"sub":"plush-grooming","name":"Plush Luxury Grooming","tagline":"The neighbourhood grooming lounge","specialty":"Unisex salon · CR Park, South Delhi"},{"sub":"martina-wu-salon","name":"Martina Wu Salon","tagline":"Where Delhi gets its dream hair","specialty":"Hair studio · Malviya Nagar & Defence Colony"},{"sub":"vipull-yoga-academy","name":"Vipull Yoga Academy","tagline":"Traditional yoga · Rishikesh parampara","specialty":"Yoga therapy & classes · Pushp Vihar, South Delhi"},{"sub":"nes-tutors","name":"NES Tutors","tagline":"Premium home tutoring","specialty":"Tutoring · South Delhi"},{"sub":"deluxe-pet","name":"Deluxe Pet Store & Grooming Parlour","tagline":"The calm-pet promise","specialty":"Pet grooming · Palam Vihar, Gurgaon"},{"sub":"the-health-lab","name":"The Health Lab","tagline":"Fat loss is a protocol, not a punishment","specialty":"Nutrition & wellness coaching · online"}];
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
