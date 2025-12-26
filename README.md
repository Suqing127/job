
```
recruitment_system
├─ backend
│  ├─ .env
│  ├─ add-resume-field.js
│  ├─ check-database.js
│  ├─ ensureUserIdType.js
│  ├─ fixExistingUsers.js
│  ├─ fixJobUserIds.js
│  ├─ fixResumeField.js
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ server.js
│  ├─ src
│  │  ├─ config
│  │  │  └─ database.js
│  │  ├─ controllers
│  │  │  ├─ applicationController.js
│  │  │  ├─ authController.js
│  │  │  ├─ employerJobController.js
│  │  │  ├─ jobController.js
│  │  │  ├─ profileController.js
│  │  │  ├─ uploadController.js
│  │  │  └─ userController.js
│  │  ├─ middleware
│  │  │  ├─ auth.js
│  │  │  └─ errorHandler.js
│  │  ├─ models
│  │  │  ├─ Application.js
│  │  │  ├─ Job.js
│  │  │  ├─ Profile.js
│  │  │  └─ User.js
│  │  ├─ routes
│  │  │  ├─ applications.js
│  │  │  ├─ auth.js
│  │  │  ├─ jobs.js
│  │  │  ├─ profile.js
│  │  │  ├─ upload.js
│  │  │  └─ user.js
│  │  └─ utils
│  │     └─ constants.js
│  └─ uploads
│     ├─ avatars
│     │  ├─ avatar_6946710c9f60144f3a559682_1766403951047_k3cj7u.webp
│     │  ├─ avatar_6946db6b05e47876f63f4aa7_1766333783832_wh8z.jpg
│     │  ├─ avatar_6946db6b05e47876f63f4aa7_1766404102646_5f7tpm.webp
│     │  └─ avatar_6949914be848e8d2bfa58e8a_1766429035818_6f8xj.webp
│     ├─ logos
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766312168946_bhby3v.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766314361780_mgq9z.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766321850225_m7aqll.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766323081880_zc6kna.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766333766392_uicu8.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766333817368_fagh8h.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766335239474_qak17.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766335250845_rvi8g7.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766335466112_wkc4pa.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766335667854_3vkuah.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766401270409_h72b5dp.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766401271433_gmz2c.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766401271993_l2wf7o.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766401272506_4wzbt.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766401273309_lvxw9c.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766402205058_bwsipk.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766402869721_xvh7as.jpg
│     │  ├─ logo_6946db6b05e47876f63f4aa7_1766404152403_3dvl8l.jpg
│     │  ├─ logo_6949914be848e8d2bfa58e8a_1766429143265_edas8t.jpg
│     │  ├─ logo_6949914be848e8d2bfa58e8a_1766429615160_6x0ho3d.jpg
│     │  └─ logo_6949914be848e8d2bfa58e8a_1766429698775_8inio7.jpg
│     ├─ resume
│     │  ├─ resume-1766338185921-264700287.pdf
│     │  ├─ resume-1766338444053-241320115.pdf
│     │  ├─ resume-1766339289228-633655091.pdf
│     │  ├─ resume-1766339580849-164094663.pdf
│     │  └─ resume-1766339739625-247153241.pdf
│     ├─ resumes
│     │  ├─ resume_6946710c9f60144f3a559682_1766404057353_pkkdac.pdf
│     │  └─ resume_6946710c9f60144f3a559682_1766429790257_x3yo2.pdf
│     └─ temp
├─ db
│  ├─ .env
│  ├─ dist
│  │  ├─ index.d.ts
│  │  ├─ index.d.ts.map
│  │  ├─ index.js
│  │  ├─ index.js.map
│  │  ├─ models
│  │  │  ├─ Application.d.ts
│  │  │  ├─ Application.d.ts.map
│  │  │  ├─ Application.js
│  │  │  ├─ Application.js.map
│  │  │  ├─ CrawlTask.d.ts
│  │  │  ├─ CrawlTask.d.ts.map
│  │  │  ├─ CrawlTask.js
│  │  │  ├─ CrawlTask.js.map
│  │  │  ├─ Job.d.ts
│  │  │  ├─ Job.d.ts.map
│  │  │  ├─ Job.js
│  │  │  ├─ Job.js.map
│  │  │  ├─ User.d.ts
│  │  │  ├─ User.d.ts.map
│  │  │  ├─ User.js
│  │  │  └─ User.js.map
│  │  ├─ scripts
│  │  │  ├─ importJobs.d.ts
│  │  │  ├─ importJobs.d.ts.map
│  │  │  ├─ importJobs.js
│  │  │  ├─ importJobs.js.map
│  │  │  ├─ initCollections.d.ts
│  │  │  ├─ initCollections.d.ts.map
│  │  │  ├─ initCollections.js
│  │  │  └─ initCollections.js.map
│  │  └─ utils
│  │     ├─ database.d.ts
│  │     ├─ database.d.ts.map
│  │     ├─ database.js
│  │     └─ database.js.map
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ src
│  │  ├─ controllers
│  │  ├─ index.ts
│  │  ├─ middleware
│  │  ├─ models
│  │  │  ├─ Application.ts
│  │  │  ├─ CrawlTask.ts
│  │  │  ├─ Job.ts
│  │  │  ├─ services
│  │  │  └─ User.ts
│  │  ├─ routes
│  │  ├─ scripts
│  │  │  └─ importJobs.ts
│  │  ├─ services
│  │  └─ utils
│  │     └─ database.ts
│  ├─ tsconfig.json
│  └─ uploads
├─ frontend
│  ├─ .env.development
│  ├─ .env.production
│  ├─ env.d.ts
│  ├─ index.html
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ public
│  │  └─ favicon.ico
│  ├─ README.md
│  ├─ src
│  │  ├─ api
│  │  │  ├─ application.ts
│  │  │  ├─ auth.ts
│  │  │  ├─ index.ts
│  │  │  └─ job.ts
│  │  ├─ App.vue
│  │  ├─ components
│  │  │  ├─ JobEditForm.vue
│  │  │  ├─ NavBar.vue
│  │  │  └─ ResumeUploader.vue
│  │  ├─ main.ts
│  │  ├─ router
│  │  │  └─ index.ts
│  │  ├─ store
│  │  │  └─ user.ts
│  │  ├─ types
│  │  │  └─ index.ts
│  │  ├─ utils
│  │  │  └─ image.ts
│  │  └─ views
│  │     ├─ EditJobView.vue
│  │     ├─ EmployerJobsView.vue
│  │     ├─ HomeView.vue
│  │     ├─ JobDetailView.vue
│  │     ├─ JobsView.vue
│  │     ├─ LoginView.vue
│  │     ├─ MyApplicationsView.vue
│  │     ├─ NotFoundView.vue
│  │     ├─ PostJobView.vue
│  │     ├─ ProfileView.vue
│  │     ├─ RegisterView.vue
│  │     ├─ ResumeUpload.vue
│  │     ├─ TempJobsView.vue
│  │     └─ TestView.vue
│  ├─ tsconfig.json
│  └─ vite.config.ts
├─ job-spider
│  ├─ companyLogo
│  │  ├─ %E4%B8%89%E5%8F%A0%E7%BA%AAlogo.png
│  │  ├─ %E4%B8%8A%E4%B8%8B%E7%89%88logo.jpg
│  │  ├─ %E4%B8%AD%E8%88%AA.jpg
│  │  ├─ %E4%B8%AD%E9%9F%B6LOGO_20220118162300.jpg
│  │  ├─ %E4%BC%81%E4%B8%9A%E5%BE%AE%E4%BF%A1%E6%88%AA%E5%9B%BE_17255138995421%281%29.png
│  │  ├─ %E4%BC%81%E4%B8%9Alogo.png
│  │  ├─ %E5%85%94%E5%8D%9A%E5%A3%AB%E5%A4%B4%E5%83%8F.jpg
│  │  ├─ %E5%85%AC%E5%8F%B8%E5%9B%BE%E6%A0%87.jpg
│  │  ├─ %E5%85%AC%E5%8F%B8logo%E6%88%AA%E5%9B%BE.jpg
│  │  ├─ %E5%85%AC%E5%8F%B8logo.jpg
│  │  ├─ %E5%85%AC%E5%8F%B8LOGO2.jpg
│  │  ├─ %E5%85%AC%E5%8F%B8logo3.png
│  │  ├─ %E5%8D%95%E4%B8%AAlogo.png
│  │  ├─ %E5%8D%9A%E5%A3%AB%E5%B8%BD%E7%AB%96%E7%89%88-01.jpg
│  │  ├─ %E5%8F%A6%E4%B8%80%E4%B8%AA%E5%B8%B8%E7%94%A8LOGO.jpg
│  │  ├─ %E5%90%8C%E6%9D%B0LOGO.jpg
│  │  ├─ %E5%92%8C%E7%94%9F%E6%BA%90LOGO.png
│  │  ├─ %E5%93%81%E7%89%8C%E5%88%86%E6%94%AF.jpg
│  │  ├─ %E5%9B%BE%E7%89%871.png
│  │  ├─ %E5%9B%BE%E7%89%875.jpg
│  │  ├─ %E5%A4%96%E4%BC%81%E5%BE%B7%E7%A7%91Logo%EF%BC%88%E5%BD%A9%E8%89%B2%E6%A0%87%E5%BF%97%EF%BC%89.png
│  │  ├─ %E5%A4%9A%E6%81%A9dawn%20%20%20Logo.png
│  │  ├─ %E5%A4%A7%E7%A6%B9logo.png
│  │  ├─ %E5%A4%A9%E7%91%9Elogo.png
│  │  ├─ %E5%B9%B3%E5%AE%89%E8%BD%A6%E7%AE%A1%E5%AE%B6logo.jpg
│  │  ├─ %E5%B9%B3%E5%AE%89logo.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210107091928.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210111113926.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210113162005.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210430172114.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210508110823.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210624152154.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20210823150719.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20221206092023.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20230105191832.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20230419154439.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20230621094132.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20230630090812.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20230913095923.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240123095226.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240129094237.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240514154814.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240621085245.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240802141124.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20241009172219.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_2025-11-20_160906_247.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20250503140841.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20250530213046.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20250612172400.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20250627150127.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E6%88%AA%E5%9B%BE_20210227165902.png
│  │  ├─ %E5%BE%AE%E4%BF%A1%E6%88%AA%E5%9B%BE_20240118131934.png
│  │  ├─ %E6%8D%95%E8%8E%B71.JPG
│  │  ├─ %E6%96%B0%E4%B8%9C%E6%96%B9logo-2.png
│  │  ├─ %E6%96%B9logo.jpg
│  │  ├─ %E6%98%95%E9%94%90%E8%87%B3%E6%88%90logo.jpg
│  │  ├─ %E6%99%BA%E8%81%94%E7%8C%8E%E5%A4%B4.png
│  │  ├─ %E6%9C%B4%E6%9C%B4LOGO-%E6%AD%A3%E6%96%B9%E5%BD%A2.png
│  │  ├─ %E6%A0%87%E5%BF%97png.png
│  │  ├─ %E6%AD%A3%E6%B4%8B.png
│  │  ├─ %E6%B5%B7%E6%8E%A7%E7%89%A9%E4%B8%9A%EF%BC%88%E9%82%AE%E7%AE%B1%EF%BC%89.png
│  │  ├─ %E6%B7%85%E5%87%8Flogo.jpg
│  │  ├─ %E6%BE%B3%E6%9E%84logo.png
│  │  ├─ %E7%91%BE%E9%98%B3logo.png
│  │  ├─ %E7%94%B5%E8%84%91%E5%A3%81%E7%BA%B8%E5%B1%8F%E4%BF%9D%E5%9B%BE%E7%89%87.png
│  │  ├─ %E7%A5%A5%E4%BA%91log02.jpg
│  │  ├─ %E7%A7%91%E9%A1%BAlogo%E8%93%9D.png
│  │  ├─ %E7%AB%96%E7%89%88-%E8%8B%B1%E6%96%87.jpg
│  │  ├─ %E7%BB%BF-%E6%A8%AA%E7%89%88.png
│  │  ├─ %E8%83%A4%E8%AA%89%E6%A0%87%E5%BF%97LOGO.jpg
│  │  ├─ %E8%89%BE%E7%BE%8E%E7%A7%91%E5%81%A5logoB.jpg
│  │  ├─ %E8%8E%B2%E8%8A%B1.png
│  │  ├─ %E8%93%9D%E8%89%B2.png
│  │  ├─ %E8%B4%9D%E6%AF%851.png
│  │  ├─ %E8%BE%9B%E5%8C%96%26%E8%BE%9B%E8%AF%9A%20logo_01.png
│  │  ├─ %E8%BF%9C%E5%A4%A7%E5%8F%A0%E5%BC%8Flogo.png
│  │  ├─ %E9%87%91%E5%BE%B7logo.png
│  │  ├─ %E9%93%B6.png
│  │  ├─ %E9%98%B3%E5%85%89%E5%8F%B8%E6%A0%87.png
│  │  ├─ %E9%99%B5%E6%B0%B4%E5%8F%91%E6%8E%A7logo%E5%85%A8%E7%A7%B0.jpg
│  │  ├─ %E9%9D%92%E7%BD%91%E7%A7%91%E6%8A%80%E5%9B%ADlogo.png
│  │  ├─ %E9%9F%A9%E8%BF%9Blogo%20%282%29.jpg
│  │  ├─ %E9%BB%91%E5%AD%97.png
│  │  ├─ %E9%BE%99%E8%B7%83%E9%87%91%E9%B2%A4LOGO.png
│  │  ├─ 04f5707fd4118b6ce289e3dc7dd3000.jpg
│  │  ├─ 08.png
│  │  ├─ 0d10cfa7f745199ad16773fe679461f4.jpg
│  │  ├─ 1%EF%BC%9A1.jpg
│  │  ├─ 1-1-LOGO-%E6%A8%AA%E7%89%88%E7%BA%A2-%E5%8F%B0%E9%93%83%E6%A0%87%E5%BF%97-01.png
│  │  ├─ 11%20%E7%99%BD%E5%BA%95%20%E8%BE%93%E5%87%BA%20%281%29.png
│  │  ├─ 11.jpg
│  │  ├─ 120897942.png
│  │  ├─ 121115546.png
│  │  ├─ 123194365.png
│  │  ├─ 124049994.png
│  │  ├─ 124652199.png
│  │  ├─ 124814690.png
│  │  ├─ 129910544.png
│  │  ├─ 131960128.png
│  │  ├─ 132157220.png
│  │  ├─ 135536763.png
│  │  ├─ 13619457.png
│  │  ├─ 13F8CC69EBC84CFCADF9FDB65ED70EA8.jpg
│  │  ├─ 140418276.png
│  │  ├─ 140698119.png
│  │  ├─ 141361012.png
│  │  ├─ 141554096.png
│  │  ├─ 142536400.png
│  │  ├─ 14325521.png
│  │  ├─ 143355687.png
│  │  ├─ 145384812.png
│  │  ├─ 146317335.png
│  │  ├─ 146727023.png
│  │  ├─ 146762135.png
│  │  ├─ 147539642.png
│  │  ├─ 147754035.png
│  │  ├─ 148198939.png
│  │  ├─ 148450084.png
│  │  ├─ 148478931.png
│  │  ├─ 148613096.png
│  │  ├─ 148688244.png
│  │  ├─ 149511196.png
│  │  ├─ 149672499.png
│  │  ├─ 149955668.png
│  │  ├─ 149984722.png
│  │  ├─ 150208360.png
│  │  ├─ 150261031.png
│  │  ├─ 150261442.png
│  │  ├─ 150272483.png
│  │  ├─ 150394693.png
│  │  ├─ 150527492.png
│  │  ├─ 150690175.png
│  │  ├─ 150760673.png
│  │  ├─ 150925567.png
│  │  ├─ 150953933.png
│  │  ├─ 151005069.png
│  │  ├─ 151029139.png
│  │  ├─ 151043608.png
│  │  ├─ 151256113.png
│  │  ├─ 151262946.png
│  │  ├─ 151435635.png
│  │  ├─ 151528808.png
│  │  ├─ 1725942450788.png
│  │  ├─ 18515622.png
│  │  ├─ 1cda932beaa6d4798789c1ae3e0905b8.png
│  │  ├─ 1ce974f7d17b6672b963bb965f57e63f.png
│  │  ├─ 1df26358c9c4c1c5c3acb1a657ad10a.png
│  │  ├─ 2.jpg
│  │  ├─ 200637108412_136x136.png
│  │  ├─ 203090450398_136x136.jpg
│  │  ├─ 204512584175_100x100.jpg
│  │  ├─ 204592112176_136x136.jpg
│  │  ├─ 21C2F216E9864BEABAE56CF1F0DE6DE1.jpg
│  │  ├─ 22676046833cef6fb767b7b5de0c1c5c.png
│  │  ├─ 22ec1d3f-32c8-4f84-af21-bdd6b8aabb44.png
│  │  ├─ 23318848.png
│  │  ├─ 25635761.png
│  │  ├─ 260dc94bcac2776a5bd4f1f396e0593.jpg
│  │  ├─ 26f480f2-f5bc-475a-af7f-b0b0911bba70.png
│  │  ├─ 2852546952cdc238507993eae95635e6.jpg
│  │  ├─ 29384468.png
│  │  ├─ 2b2cdca0307c2a9d578c4816e54b08bd.png
│  │  ├─ 30453398.png
│  │  ├─ 30975128.png
│  │  ├─ 32017971.png
│  │  ├─ 34.jpg
│  │  ├─ 34659383.png
│  │  ├─ 34rpJdXocKBl7gJiEFB877FA84A2CBF37376FC4A21DC4C2B.jpg
│  │  ├─ 360%E6%88%AA%E5%9B%BE20210215191748968.jpg
│  │  ├─ 366fb7dae0da0f9cced44122070e304d092.jpg
│  │  ├─ 368333108ac8029d6154ae3c89d3900e092.jpg
│  │  ├─ 37507623.png
│  │  ├─ 39872461.png
│  │  ├─ 3CF8268EFD1C4497A5C748BB8AE13C98.gif
│  │  ├─ 3dcc50bb63a2143ec448cba747fbf9a1.jpg
│  │  ├─ 3dd82be0a9e6c917964c4eeef14c6a7b.png
│  │  ├─ 3E7C2939D34F4FC1BCF6F521CFC8346C.jpg
│  │  ├─ 40e107522298a435413af8991d581171.jpg
│  │  ├─ 442aed04-d0e8-48e9-9750-35a7d7dfdc73.jpg
│  │  ├─ 454583.png
│  │  ├─ 46283438.png
│  │  ├─ 46640611.png
│  │  ├─ 46763972.png
│  │  ├─ 47736A9834104BD2ACFE77E7E12C01C2.jpg
│  │  ├─ 478f281ce5b857ca3aaa89d9a618eda.png
│  │  ├─ 48cfd220-c43e-477c-a0dc-e49a8d318408.jpg
│  │  ├─ 49641922.png
│  │  ├─ 497872c1-ea8b-412d-8cff-e94e9d753b3a.jpg
│  │  ├─ 4B32CA0BFF0C4D8E99D33B71EB11ECCB.JPG
│  │  ├─ 4dc08981-98c1-4447-8e45-ac14bf6fd3f5.png
│  │  ├─ 5.01.png
│  │  ├─ 527abb3b0ff90dea9590687c5de42fc.jpg
│  │  ├─ 52902fa7edb0ee534fffa0b13360b78.jpg
│  │  ├─ 53847073.png
│  │  ├─ 54167092.png
│  │  ├─ 54e9d402-718f-4e35-b4c6-c326c1174d39.jpg
│  │  ├─ 550e017eee670632b29d2d414033d45d.jpg
│  │  ├─ 5a1786e7ae25c3c281140089d9cc4721.jpg
│  │  ├─ 6176DEDBFFFF49438CEF50BFFD91A8BE.gif
│  │  ├─ 61e84520ef8434380ca473bf4b1985bb.jpg
│  │  ├─ 62241783.png
│  │  ├─ 6423270d9f072765ee91a5d70149836.png
│  │  ├─ 644c021d-2d90-4dbc-b409-c5eec0adf12c.png
│  │  ├─ 65654808.png
│  │  ├─ 661013301f1d3637e544d375b38c0ff.png
│  │  ├─ 66586072.png
│  │  ├─ 666.jpg
│  │  ├─ 668e1a4d-f6da-4cef-87d5-42d76956dfed.jpg
│  │  ├─ 669d9b8b9f6a231402c2499a759ff2d.jpg
│  │  ├─ 67144563.png
│  │  ├─ 69cf5606128dc92dabb01896fdc2d19d.png
│  │  ├─ 6b0e48a2025ff68779a94d58584e7565.jpg
│  │  ├─ 6B1323874AE149E3B5C8F7242095D508.gif
│  │  ├─ 6f7eacec-6b89-4567-a0db-7662117e3652.png
│  │  ├─ 7782DD6E1F2242FAA46C08DA14314A75.gif
│  │  ├─ 79abb5f942f1bad7723ccb3ce83a82b8.jpg
│  │  ├─ 7c3c887eeceb3ffdb6905e0f53d09907.jpg
│  │  ├─ 7c854c06acf5dd1ee79fe451d39aa4e6.png
│  │  ├─ 7daeeabb6295739063348860652a791.png
│  │  ├─ 812f864a-833e-49f6-a626-fe340a5c6108.png
│  │  ├─ 819ca74bc39e37a0ecea47263fd2449%281%29.jpg
│  │  ├─ 823439285774464764.jpg
│  │  ├─ 83228de18cce0b1991b41bef697993c.png
│  │  ├─ 84473f625bfd110a95fbd4af04d01feb.png
│  │  ├─ 84880617.png
│  │  ├─ 88d037dde61b45552ca6a11e158de76a.jpg
│  │  ├─ 89f52f327077cf1235566c920b18eb82.png
│  │  ├─ 8A7706CE76F740608E6988E91CAEDDDA.jpg
│  │  ├─ 8b1b18347246bfcabcf272e641d0e7e9.jpg
│  │  ├─ 8C049B488F8343B6B92FD1548853EAD2.gif
│  │  ├─ 8CD3C38840BC41939F1290076C5A1EC4.jpg
│  │  ├─ 8da6f9fc6e25a1990019d2c33a11aa6.jpg
│  │  ├─ 90959a707a1319e283dd0a1b5336bf87.jpg
│  │  ├─ 92CA00D1B15680CCEC42B1727F764899.jpg
│  │  ├─ 9537F730A3104C27B2B7F27F6FBA30B5.jpg
│  │  ├─ 96fa781a-bf38-4671-bcc6-99b704d0c1ef.jpg
│  │  ├─ 9b58d62dea2dca0718eaccf675a9855f.png
│  │  ├─ 9c5a9a9c-aca5-4814-8320-aa7f11c6c8a0.png
│  │  ├─ A1D02064EC22421D8AF6AE9BD5E6BB2B.jpg
│  │  ├─ a4b053939ad8bfe36bfe1c266942f96c.png
│  │  ├─ A6693CEB-B2F4-488A-B00A-D2F746C21083.png
│  │  ├─ AACFFEFD34C4485C99C0CFE165C0DD04.JPG
│  │  ├─ ab9dd365a308115aa6e3c28bcfcfbd64.jpeg
│  │  ├─ ad2416d47e2f04b86d75f4db2d650fd.png
│  │  ├─ AFFB6B7DBB164F3F9947CE1A24748618.jpg
│  │  ├─ b8d939bd-b8ad-4be8-a6cd-bee67f9f41dc.jpg
│  │  ├─ BA214F63DCAAC009DF68CE560A4D568B.jpg
│  │  ├─ be15115aa9fc7c48b98e75be0726b45.png
│  │  ├─ C11CB25D0D42480680A374FFC3C81701.jpg
│  │  ├─ c1a41670-baa2-4c9e-bac7-a0c695acef3a.JPG
│  │  ├─ c700d1850ad7cf94a2c8f9d7e849e245.png
│  │  ├─ Carlsberg%20logo%20%283%29.png
│  │  ├─ CBCDB84354DA4EF5BAA8AC292AF598C2.jpg
│  │  ├─ cc8dbf26a278b1735383b9a0de2eac9.jpg
│  │  ├─ ce110fa58d2a9e8ff57c36c54747605.jpg
│  │  ├─ d0a38158-cf11-433d-b626-b130e6520350.jpg
│  │  ├─ d11ca0f5-1408-4889-a82e-ad5c8c50fb6b.png
│  │  ├─ d4eee78b26086e2accc1db060fe58ad8.jpg
│  │  ├─ D6546C20A71E4CBA97F2C4170DE0B6E4.jpg
│  │  ├─ D797233055C54AC988C274B844C12A16.jpg
│  │  ├─ D85F0D854CEA4DC6BB764CDF0A2C09BD.jpg
│  │  ├─ DAEE33326FC64379BAB69BF3D44DD6A3.jpg
│  │  ├─ dd8ea8f49e59bd23b06ff4b600f03d88.png
│  │  ├─ df8fb995c7ae8a8ee43336ec2f76fc7f.png
│  │  ├─ E24ECB6509AE42138BB2ACE448260381.jpg
│  │  ├─ e25576da1306562f1f9df70e76c8d28c.png
│  │  ├─ E7075AC2F0D54AF2AF4DC31ECD36FD68.gif
│  │  ├─ e73356d27da67f02037b110c41b4b0f.png
│  │  ├─ ebbc49fe6365bdd49114b4c8be2c4756.jpg
│  │  ├─ ef5b7185be463dcac2c9552e1ca88d20.png
│  │  ├─ F15B4EEF5EC1473C9BEDA922F52875ED.jpg
│  │  ├─ f1607c5c4f0dcb5ef44e5b94de55301a%281%29.jpg
│  │  ├─ f5b6abe2c98c61295887142a8c6c5a1.png
│  │  ├─ f6d38b1c8ab06d8a978c73b21af14e5.jpg
│  │  ├─ f7afd6ea442bb19b55fa1640979885f.png
│  │  ├─ fb75565fc1728de6ec544976fe1911ec.jpg
│  │  ├─ fe55e98e8c83c30a5159803959e75bfa.jpg
│  │  ├─ FECEA56DD1F54947B8DB5DE83871A288.gif
│  │  ├─ ff0b76a1747a3e548085590c8623f806.jpg
│  │  ├─ ffee608a-3fbf-46ca-90b8-eb2d428a6f46.png
│  │  ├─ hp.png
│  │  ├─ IMG20220313-035643853.jpeg
│  │  ├─ iwEcAqNqcGcDAQTRAyEF0QMgBrCb-jsaZOh43wVE5HJTZUEAB9IfZAhkCAAJomltCgAL0gAB41M.jpg_720x720q90.jpg
│  │  ├─ JTP%20logo%E7%BA%A2%E5%BA%95.jpg
│  │  ├─ logo%20300x.jpg
│  │  ├─ logo%281%29_%E7%94%BB%E6%9D%BF%201.png
│  │  ├─ logo%E5%9B%BE%E7%89%87PNG.png
│  │  ├─ logo%E7%9F%A2%E9%87%8F%E5%9B%BE.png
│  │  ├─ logo-%E4%B8%AD%E6%96%87%20%282%29.png
│  │  ├─ logo-%E7%99%BD%E5%BA%95%E4%BF%AE%E6%94%B9.jpg_00.jpg
│  │  ├─ logo-%E7%99%BD%E5%BA%95.jpg
│  │  ├─ logo--%20-%20%E5%89%AF%E6%9C%AC.jpg
│  │  ├─ LOGO-MCC-3.jpg
│  │  ├─ logo.jpg
│  │  ├─ logo.png
│  │  ├─ LOGO1.png
│  │  ├─ LOGO2.jpg
│  │  ├─ LOGO200.jpg
│  │  ├─ logo4.png
│  │  ├─ LOGOda.png
│  │  ├─ logo_%E5%89%AF%E6%9C%AC.png
│  │  ├─ lQDPDhtlNt86-KfMyMzIsPzDXm6V2_kPAnaAtl-AOQA_200_200.jpg
│  │  ├─ OIP-C.jpg
│  │  ├─ SKEQI-%E4%B8%AD%E6%96%87%E4%B8%8A%E4%B8%8B.png
│  │  ├─ src%3Dhttp_%252F%252Fimages.cdn.hellocareer.cn%252F1458194716228_%E6%95%8F%E5%AE%9E%E9%9B%86%E5%9B%A2.png%26refer%3Dhttp_%252F%252Fimages.cdn.hellocareer.jpg
│  │  ├─ t042f9ba36a797cddf9.jpg
│  │  ├─ upload_552b043cc7113c3e3a250dce7cbf444c.png
│  │  ├─ upload_9210212797cb5971f9fffbbc18e1036a.png
│  │  ├─ Wecha111111tIMG53.png
│  │  └─ WechatIMG182.jpg
│  ├─ dist
│  │  ├─ crawlers
│  │  │  ├─ BaseCrawler.js
│  │  │  └─ ZhaopinCrawler.js
│  │  ├─ index.js
│  │  ├─ models
│  │  │  └─ Job.js
│  │  └─ utils
│  │     └─ ImageDownloader.js
│  ├─ jobs.csv
│  ├─ jobs.json
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ posters
│  │  ├─ %E5%85%AB%E7%82%B9%E5%8D%8ALOGO.jpg
│  │  ├─ %E5%A4%A7%E6%A5%BClogo.jpg
│  │  ├─ %E5%A4%B4%E5%83%8F.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20220401105727.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20220729094155.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240223152510.jpg
│  │  ├─ %E5%BE%AE%E4%BF%A1%E5%A4%B4%E5%83%8F_20241118110442.jpg
│  │  ├─ %E6%81%92%E5%85%B4%E9%9B%86%E5%9B%A2.jpg
│  │  ├─ %E6%9C%AA%E6%A0%87%E9%A2%98-1.png
│  │  ├─ %E8%AF%81%E4%BB%B6%E7%85%A7.jpg
│  │  ├─ %E9%99%B5%E6%B0%B4%E5%8F%91%E6%8E%A7logo%E5%85%A8%E7%A7%B0.jpg
│  │  ├─ 02ad9dfb-a0e9-4f1e-8e97-b59c8a1b7916.jpg
│  │  ├─ 08050380-8621-449f-ba05-9da48a12ef79.png
│  │  ├─ 0vBfHJdi7VWMlfkwb034b6c07abcf33e108e6e9e3e1ab860.jpg
│  │  ├─ 132.jpg
│  │  ├─ 144f785f-d0ab-471c-b854-d8b30f062567.jpg
│  │  ├─ 15725564-8993-4950-afaf-a2626768a7e5.png
│  │  ├─ 1661493373331.jpg
│  │  ├─ 17a6a14f-6bff-4308-be50-3ffbdb03eb73.png
│  │  ├─ 1db0fb29-b6e8-4f1e-a6f9-f91362f465a3.png
│  │  ├─ 2639189f-512f-41c9-ab47-a428eeb345d8.png
│  │  ├─ 317ad8d8-9400-4e45-b341-47e004541cb6.png
│  │  ├─ 3b826c9f8be7ad91bdbfb1079cca40a.jpg
│  │  ├─ 4429dcf4-6c47-4787-927d-3dc6097154e1.png
│  │  ├─ 4ba47111-bec6-496d-87ea-5131e34f11e0.png
│  │  ├─ 51173bf4-d311-4635-9bfb-6b7d3494582d.png
│  │  ├─ 53b24115-4ad4-4e4f-943e-cb02362523df.png
│  │  ├─ 541a031c-5c5d-47dd-9c24-142da5a5404a.png
│  │  ├─ 62896d38-4cc6-4db2-969c-a1d941d20065.png
│  │  ├─ 65442fa3-dc21-4861-a9d6-4f78c57b752d.jpg
│  │  ├─ 675d8b75-c9f4-4268-a29b-0869c92e3c41.png
│  │  ├─ 6ad5df03-5a97-47b2-9497-0608a837530e.png
│  │  ├─ 6dc0d491-756a-47c8-ab8b-9de3bd6ac4f0.png
│  │  ├─ 76ca7433-08b6-4a5a-976d-0bb56ca64b44.png
│  │  ├─ 77f1019c3a4b9c224adc36401ac0521.jpg
│  │  ├─ 7aeee77d-e3c6-4531-ad09-786d15441c89.png
│  │  ├─ 7b157181-85f6-4616-89ac-404d8780bf4c.png
│  │  ├─ 7QNi3Vl46FxMuJc3a93e412d449661264a7c76c28d1df739.jpg
│  │  ├─ 86e82f54-d5d7-48f4-acdf-989047891f2d.jpg
│  │  ├─ 87ab2f76-f59b-48b1-ba97-2be27f732be5.png
│  │  ├─ 90dc2699-edad-401f-b41e-9b7c479e809f.jpg
│  │  ├─ 9952c344-91ba-4876-982f-a469025c14c9.jpg
│  │  ├─ 9e86fe1a-efa4-42fb-a732-5883503ac1b7.jpg
│  │  ├─ a9b0a973-57f6-4c12-b95f-a293282f5956.png
│  │  ├─ ac0f35fc-d09d-4912-9bdc-e6e20f52d4c7.png
│  │  ├─ aJqIaUiGTdLuF9mf6b1985a450c6b78420612da336214d4d.jpg
│  │  ├─ avatar_f1.png
│  │  ├─ avatar_f2.png
│  │  ├─ avatar_f3.png
│  │  ├─ avatar_f4.png
│  │  ├─ avatar_f5.png
│  │  ├─ avatar_f7.png
│  │  ├─ avatar_f8.png
│  │  ├─ avatar_m1.png
│  │  ├─ avatar_m2.png
│  │  ├─ avatar_m3.png
│  │  ├─ avatar_m4.png
│  │  ├─ b6118e486841b36f4f56d6d6a5e2b4f4.jpg%3Fx-oss-process%3Dimage%252Fcrop%252Cx_0%252Cy_13%252Cw_590%252Ch_590
│  │  ├─ b876f28e-e15c-46cf-ad1b-20985061d893.jpg
│  │  ├─ bDVQ5Kzx4CK7OxH782456411d45658fb2fbb2bb676e91019.jpg
│  │  ├─ c2ca2f2e-7a67-4907-a261-4709333a3fce.jpg
│  │  ├─ cd100f7b-64ff-4f8b-9d72-9c54515e92a0.png
│  │  ├─ CnH8FvXrDtnbzsUI9a5b650fb9be1bce9e6e709f6e5a383c.jpg
│  │  ├─ cSV11cwEnze1CvYQba31b2863f80efa3c58d424611a4eef7.jpg
│  │  ├─ d829a2b1-6542-4711-8fc2-9fe9ad275774.png
│  │  ├─ daad579b-4121-490f-99b0-f8bbfa39c3b7.png
│  │  ├─ dHycij3WXCzLnOrY3286c7818b3551abfae3e31eadc59baf.jpg
│  │  ├─ DQgRbKzE0cu2lYUi04903668d9a8bcae5929a6ce8946061c.jpg
│  │  ├─ e2bba191-876d-4d5c-ab88-7a45493d9c3d.png
│  │  ├─ e2d952f7-c5d6-43f1-bff6-365f1a064d85.jpg
│  │  ├─ edef285dd9f791c803a4eaf0a17a769.jpg
│  │  ├─ ef063f24-e2f6-4e16-aaeb-e31979793b9e.png
│  │  ├─ EfuT6Fsnr2eG60sQfcdc0274e5dd39cfe34ccabae6b58d0d.jpg
│  │  ├─ f8ad5a9a-5fe5-46ad-a7a2-499496cc0224.png
│  │  ├─ fa7b2425c2070356c2018b50eb23106b.jpg%3Fx-oss-process%3Dimage%252Fcrop%252Cx_0%252Cy_0%252Cw_960%252Ch_960
│  │  ├─ fb99110e-ee19-42b8-8293-89040145cbf0.jpg
│  │  ├─ fbda5098252cde28cb51f035c27a41ac.jpg%3Fx-oss-process%3Dimage%252Fcrop%252Cx_0%252Cy_0%252Cw_640%252Ch_640
│  │  ├─ fc35d869-98b8-4eb5-ae7e-309608db3cec.png
│  │  ├─ ff3d3245-4c10-4fb4-b46c-71af04d95a8b.png
│  │  ├─ fgehQvNuMhl1MRso6902c1c7cfe27b877872126533ecddaf.jpg
│  │  ├─ gC0r3Qx8gURWPQHx03c155c23d204a1fe892775cab46a1ce.jpg
│  │  ├─ hQ2aY0j9CY7Tj9C9b2761e1cbf39e659659866ad0189be7b.jpg
│  │  ├─ iwEcAqNqcGcDAQTRAyEF0QMgBrCb-jsaZOh43wVE5HJTZUEAB9IfZAhkCAAJomltCgAL0gAB41M.jpg_720x720q90.jpg
│  │  ├─ jIaqI5Wc4mloRizL5bc5add804ad2c20f77f6d42f0685b1d.jpg
│  │  ├─ logo.jpg
│  │  ├─ LOGO.png
│  │  ├─ lSfSfEYEee0fBgMCbc9068d56c9999b7c38a7966a0abdabd.jpg
│  │  ├─ NKG3oVc6vS989DLb56D26CE4E55C95919FD48A7AAFBE0645.jpg
│  │  ├─ nopiYUdVkY7NiTyV3083c9828e0ffd6fc4049f4f11b6e17a.jpg
│  │  ├─ oXIYcwj1X4Khrhz18551feebacdc5d0a00fbb7742ef9adda.jpg
│  │  ├─ pcNaaF8Joib9eEl2f763ae80d249e3d659dd2be99cbbb7e0.jpg
│  │  ├─ SCXdQy9ra9Bz1nxud8280e8dba04b78e8023679a5255e0f6.jpg
│  │  ├─ UauYlIFy8NYCMnV437202D8FB23EA396C8FFA2A37D16E756.jpg
│  │  ├─ Uj21QHyoAGCn0APw630a3210ed9c9c303943a6269df74e53.jpg
│  │  ├─ VJR3y6H1QuycEFcO5d5b4adced895b00a21d8339fa617388.jpg
│  │  ├─ vUa7vcRDoprOW4bge938a67401444abc2a84d137a68803b9.jpg
│  │  ├─ w6V3qHi4gs16ua6y6aeaed7da13d9d0b8901673ca8ac16f4.jpg
│  │  ├─ wkOXPYxjV3jS8xa663ac220a8f69040a85a7f153dd012463.jpg
│  │  ├─ wTNq7lJB62Q814f6D054432B7D1DCC499EBE559E0BDD2F4A.jpg
│  │  ├─ yqJ3Oh8EF5jT3i5G3e09cb9fa423f558221808fe9988d86d.jpg
│  │  ├─ zhilian_avatar-1744621932545-5940.jpg
│  │  ├─ zhilian_avatar-1750132216505-627.jpg
│  │  ├─ zhilian_avatar-1753080217906-7015.jpg
│  │  ├─ zhilian_avatar-1755584109930-9254.jpeg
│  │  ├─ zhilian_avatar-1755657993174-85.png
│  │  ├─ zhilian_avatar-1757493738644-2760.jpg
│  │  ├─ zhilian_avatar-1762568752948-2022.jpg
│  │  ├─ zhilian_avatar-1763373480926-9008.png
│  │  ├─ zhilian_avatar-1764142185542-4660.png
│  │  └─ zhilian_avatar-1765865922726-6230.jpg
│  ├─ src
│  │  ├─ crawlers
│  │  │  ├─ BaseCrawler.ts
│  │  │  └─ ZhaopinCrawler.ts
│  │  ├─ index.ts
│  │  ├─ models
│  │  │  └─ Job.ts
│  │  └─ utils
│  │     └─ ImageDownloader.ts
│  └─ tsconfig.json
├─ package-lock.json
└─ package.json

```