/* ==================================================================
   1. 보호 장치: localStorage가 막힌 환경 대비
   ================================================================== */
    // localStorage가 막힌 환경(일부 미리보기/앱 내 브라우저)에서도 멈추지 않게 하는 보호 장치
    (function () {
      try { window.localStorage.getItem("__t"); }
      catch (err) {
        const mem = {};
        const fake = {
          getItem: k => (k in mem ? mem[k] : null),
          setItem: (k, v) => { mem[k] = String(v); },
          removeItem: k => { delete mem[k]; }
        };
        try { Object.defineProperty(window, "localStorage", { value: fake, configurable: true }); } catch (e2) {}
      }
    })();

/* ==================================================================
   2. 메인 기능: 더미 데이터 / 화면 전환 / 식단 / 정기권
   ================================================================== */
    // ---------- 더미 데이터 ----------
    // ---------- 날짜별 식단 (날짜마다 다르게 자동 생성) ----------
    // 메인 메뉴 목록 길이를 37(소수)로 맞춰서, 연속된 37일 동안은 같은 메인 메뉴가 절대 겹치지 않음
    const MENU_DATA = {
      breakfastMain: ["햄치즈 토스트","에그 샌드위치","베이글 크림치즈","프렌치토스트","팬케이크","소고기죽","야채죽","호박죽","누룽지","김치볶음밥","계란볶음밥","참치마요 주먹밥","시리얼","요거트 그래놀라","감자샐러드 샌드위치","크로와상","모닝빵 샐러드","소시지 에그 머핀","핫도그","단호박 샐러드","계란말이 정식","콩나물밥","북어죽","닭죽","잡곡밥 한식 정식","치즈 오믈렛","베이컨 에그 토스트","고구마 샐러드 샌드위치","참치김밥","유부초밥","햄에그 덮밥","옥수수 수프 & 빵","닭가슴살 샐러드","시금치 키쉬","토마토 샌드위치","쌀 와플","프렌치 오믈렛"],
      breakfastSide: ["우유","과일 샐러드","두유","삶은 계란","오렌지 주스","방울토마토","요거트","바나나","사과 한쪽","식혜","미니 샐러드","옥수수콘 수프","시리얼바"],
      lunchMain: ["제육볶음","닭갈비","소불고기","오징어볶음","고등어구이","갈치조림","두루치기","카레라이스","짜장밥","탕수육","치킨마요덮밥","낙지덮밥","규동","쭈꾸미볶음","떡갈비","함박스테이크","제육쌈밥","오므라이스","볶음우동","비빔밥","닭강정","돼지갈비찜","생선까스","찜닭","훈제오리구이","연어덮밥","마파두부밥","보쌈","잔치국수","닭다리 간장구이","김치볶음밥","불고기 비빔밥","새우볶음밥","순살 간장치킨","차돌박이 숙주볶음","동그랑땡 정식","메밀소바"],
      lunchSoup: ["김치찌개","된장찌개","순두부찌개","미역국","콩나물국","북엇국","어묵국","계란국","감자국","시금치 된장국","육개장"],
      lunchSide: ["배추김치","깍두기","콩나물무침","시금치나물","어묵볶음","멸치볶음","감자조림","계란찜","도라지무침","잡채","오이무침","브로콜리 초무침","단무지"],
      dinnerMain: ["돈가스","치즈돈가스","닭다리구이","양념치킨","토마토 스파게티","크림 파스타","로제 파스타","햄버거 스테이크","소고기 야채볶음","간장 불고기","닭고기 카레","치킨 카츠","새우튀김 정식","연어 스테이크","불고기 피자","수제 햄버거","쇠고기 장조림 정식","오징어 튀김","닭죽 & 전","제육 덮밥","고추장 삼겹살구이","닭볶음탕","부대 볶음","칠리 새우","떡볶이 & 튀김","비빔냉면","물냉면","탕수육 덮밥","카레 우동","데리야끼 치킨","두부 스테이크","꼬치구이 모둠","순대볶음","오리 불고기","가지 덮밥","닭가슴살 월남쌈","차슈 덮밥"],
      dinnerSoup: ["미역국","어묵탕","유부국","된장국","맑은 콩나물국","들깨 미역국","순두부국","김치콩나물국","팽이버섯국","소고기 무국","콩비지찌개"],
      dinnerSide: ["코울슬로","샐러드","단무지","피클","김치","깍두기","옥수수 샐러드","감자튀김","마카로니 샐러드","양배추 샐러드","오이무침","새싹 샐러드","미니 푸딩"]
    };
    // 그날의 번호 (날짜가 하루 지나면 1씩 늘어남)
    function dayIndex(date) {
      return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    }
    function pick(list, n) { return list[((n % list.length) + list.length) % list.length]; }
    // 날짜를 넣으면 그날의 조식/중식/석식을 돌려줌 (같은 날짜는 항상 같은 메뉴)
    function getMenu(date) {
      const n = dayIndex(date);
      return {
        breakfast: pick(MENU_DATA.breakfastMain, n) + ", " + pick(MENU_DATA.breakfastSide, n * 5 + 2),
        lunch:     pick(MENU_DATA.lunchMain, n) + ", " + pick(MENU_DATA.lunchSoup, n * 3 + 1) + ", " + pick(MENU_DATA.lunchSide, n * 7 + 3),
        dinner:    pick(MENU_DATA.dinnerMain, n) + ", " + pick(MENU_DATA.dinnerSoup, n * 5 + 4) + ", " + pick(MENU_DATA.dinnerSide, n * 3 + 6)
      };
    }
    let passRemain = 0;                 // 남은 정기권 횟수
    let calYear = new Date().getFullYear();
    let calMonth = new Date().getMonth(); // 0~11

    // ---------- 화면 전환 함수 ----------
    function showScreen(id) {
      document.querySelectorAll(".screen").forEach(s => s.hidden = true);
      document.getElementById(id).hidden = false;
    }

    // ---------- 남은 횟수 표시 갱신 ----------
    function updatePassUI() {
      const has = passRemain > 0;
      document.getElementById("main-pass-remain").hidden = !has;
      document.getElementById("monthly-pass-remain").hidden = !has;
      document.getElementById("main-pass-remain").textContent = "남은 횟수: " + passRemain + "회";
      document.getElementById("monthly-pass-remain").textContent = "남은 횟수: " + passRemain + "회";
      document.getElementById("pass-remain-text").textContent = "남은 횟수: " + passRemain + "회";
      document.getElementById("pass-status-text").textContent = "구독 상태: " + (has ? "이용 중" : "미구매");
    }

    // ---------- 오늘 식단 표시 ----------
    function renderToday() {
      const d = new Date();
      const days = ["일","월","화","수","목","금","토"];
      document.getElementById("today-date").textContent =
        d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate() + " (" + days[d.getDay()] + ")";
      const menu = getMenu(d);            // 오늘 날짜의 메뉴
      document.getElementById("meal-breakfast-menu").textContent = menu.breakfast;
      document.getElementById("meal-lunch-menu").textContent = menu.lunch;
      document.getElementById("meal-dinner-menu").textContent = menu.dinner;
    }

    // ---------- 달력 그리기 ----------
    function renderCalendar() {
      document.getElementById("calendar-month-label").textContent = calYear + "년 " + (calMonth+1) + "월";
      const firstDay = new Date(calYear, calMonth, 1).getDay();
      const lastDate = new Date(calYear, calMonth + 1, 0).getDate();

      for (let w = 1; w <= 6; w++) {
        for (let d = 0; d < 7; d++) {
          const cell = document.getElementById("cal-w" + w + "-d" + d);
          const dateNum = (w - 1) * 7 + d - firstDay + 1;
          cell.innerHTML = "";
          if (dateNum >= 1 && dateNum <= lastDate) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = dateNum;
            btn.onclick = () => showDayDetail(dateNum);
            cell.appendChild(btn);
          }
        }
      }
    }

    // ---------- 날짜 클릭 → 당일 식단 ----------
    function showDayDetail(dateNum) {
      document.getElementById("day-detail-date").textContent = calYear + "-" + (calMonth+1) + "-" + dateNum;
      const menu = getMenu(new Date(calYear, calMonth, dateNum));   // 클릭한 날짜의 메뉴
      document.getElementById("day-detail-breakfast").textContent = "조식: " + menu.breakfast;
      document.getElementById("day-detail-lunch").textContent = "중식: " + menu.lunch;
      document.getElementById("day-detail-dinner").textContent = "석식: " + menu.dinner;
      document.getElementById("day-detail").hidden = false;
    }

    // ---------- 이벤트 연결 ----------
    // 로그인 → 메인
    document.getElementById("login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const idVal = document.getElementById("login-id").value.trim();
      const pwVal = document.getElementById("login-pw").value;
      const loginErr = document.getElementById("login-error");
      if (!idVal || !pwVal) {            // 비었으면 안내만 보여 주고 중단
        loginErr.hidden = false;
        e.stopImmediatePropagation();
        return;
      }
      loginErr.hidden = true;
      document.getElementById("site-header").hidden = false;
      renderToday();
      updatePassUI();
      showScreen("screen-main");
    });

    // 홈 버튼 → 메인
    document.getElementById("btn-home").onclick = () => showScreen("screen-main");

    // 메인의 이동 버튼들
    document.getElementById("btn-go-monthly").onclick = () => { renderCalendar(); showScreen("screen-monthly"); };
    document.getElementById("btn-go-pass").onclick = () => showScreen("screen-pass");
    document.getElementById("btn-go-community").onclick = () => showScreen("screen-community");

    // 월간 식단표: 월 이동 / 닫기 / 패스 구매
    document.getElementById("btn-prev-month").onclick = () => {
      calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } renderCalendar();
    };
    document.getElementById("btn-next-month").onclick = () => {
      calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } renderCalendar();
    };
    document.getElementById("btn-day-detail-close").onclick = () => document.getElementById("day-detail").hidden = true;
    document.getElementById("btn-buy-pass").onclick = () => showScreen("screen-pass");

    // 패스 구매 / 사용
    // ---------- 정기권 구매: 구매하기 → 결제 화면 → 결제 완료 시에만 횟수 증가 ----------
    const PLANS = {                      // ※ 임시 가격: 여기만 고치면 화면 전체에 반영됨
      10: { count: 10, price: 45000 },
      20: { count: 20, price: 85000 }
    };
    let selectedPlan = null;
    const won = n => n.toLocaleString("ko-KR") + "원";
    Object.keys(PLANS).forEach(k => {
      document.getElementById("plan-" + k + "-price").textContent = won(PLANS[k].price);
    });

    function openCheckout(key) {
      selectedPlan = PLANS[key];
      document.getElementById("checkout-plan-name").textContent = selectedPlan.count + "회권";
      document.getElementById("checkout-plan-price").textContent = "결제 금액: " + won(selectedPlan.price);
      document.getElementById("checkout-after").textContent = "결제 후 남은 횟수: " + (passRemain + selectedPlan.count) + "회";
      document.getElementById("checkout-summary").hidden = false;
      document.getElementById("checkout-form").hidden = false;
      document.getElementById("checkout-done").hidden = true;
      showScreen("screen-checkout");
    }
    document.getElementById("btn-plan-10").onclick = () => openCheckout(10);
    document.getElementById("btn-plan-20").onclick = () => openCheckout(20);
    document.getElementById("btn-checkout-cancel").onclick = () => showScreen("screen-pass");
    document.getElementById("btn-checkout-done").onclick = () => showScreen("screen-pass");

    document.getElementById("checkout-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!selectedPlan) return;
      const method = document.querySelector('input[name="pay-method"]:checked').parentElement.textContent.trim().replace(/^[^가-힣]+/, "");  // 이모지 제거
      passRemain += selectedPlan.count;  // 결제 완료 후에만 횟수 증가
      updatePassUI();
      document.getElementById("checkout-done-text").textContent =
        "결제 수단: " + method + " · " + won(selectedPlan.price) + " · " + selectedPlan.count + "회 충전 · 현재 남은 횟수 " + passRemain + "회";
      document.getElementById("checkout-summary").hidden = true;
      this.hidden = true;
      document.getElementById("checkout-done").hidden = false;
      selectedPlan = null;               // 같은 결제가 두 번 처리되지 않게
    });
    document.getElementById("btn-onetouch-pass").onclick = () => {
      if (passRemain > 0) { passRemain--; updatePassUI(); document.getElementById("onetouch-result").hidden = false; }
      else { alert("정기권을 먼저 구매해주세요."); }
    };

/* ==================================================================
   3. 커뮤니티 기능: 후기 작성 / 공감(1인 1회) / 핫한 후기 TOP3 / 랭킹
   ================================================================== */
    const REVIEW_KEY = "smartmeal_reviews";
    let currentUser = "";               // 로그인한 학번

    // ---------- 저장/불러오기 (새로고침해도 유지) ----------
    function loadReviews() {
      const saved = localStorage.getItem(REVIEW_KEY);
      if (saved) return JSON.parse(saved);
      // 처음 실행 시 보여줄 샘플 후기
      return [
        { id: 1, author: "2024001", meal: "중식", score: 5, text: "제육볶음 양이 많아서 좋아요!", time: Date.now() - 3600000, likes: ["a", "b", "c"] },
        { id: 2, author: "2024002", meal: "석식", score: 4, text: "돈가스 바삭했어요", time: Date.now() - 7200000, likes: ["a"] },
        { id: 3, author: "2024003", meal: "조식", score: 3, text: "토스트가 조금 식었어요", time: Date.now() - 10800000, likes: [] }
      ];
    }
    let reviews = loadReviews();
    function saveReviews() { localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews)); }

    // 학번 일부 가리기 (예: 2024***)
    function maskId(id) { return id.slice(0, 4) + "***"; }
    // 시간 표시 (예: 3분 전)
    function timeAgo(t) {
      const m = Math.floor((Date.now() - t) / 60000);
      if (m < 1) return "방금 전";
      if (m < 60) return m + "분 전";
      if (m < 1440) return Math.floor(m / 60) + "시간 전";
      return Math.floor(m / 1440) + "일 전";
    }
    function stars(n) { return "★".repeat(n) + "☆".repeat(5 - n); }

    // ---------- 🔥 핫한 후기 TOP3 ----------
    function renderHot() {
      const list = document.getElementById("hot-list");
      list.innerHTML = "";
      const top = reviews.filter(r => r.likes.length > 0)
        .sort((a, b) => b.likes.length - a.likes.length || b.time - a.time)
        .slice(0, 3);
      document.getElementById("hot-empty").hidden = top.length > 0;
      top.forEach(r => {
        const li = document.createElement("li");
        li.id = "hot-item-" + r.id;
        li.textContent = "[" + r.meal + "] " + r.text + "  ❤️ " + r.likes.length;
        list.appendChild(li);
      });
    }

    // ---------- 후기 목록 ----------
    function renderPosts() {
      const sort = document.getElementById("community-sort").value;
      const meal = document.getElementById("community-meal-filter").value;
      const ul = document.getElementById("community-list");
      ul.innerHTML = "";

      let items = reviews.filter(r => meal === "all" || r.meal === meal);
      items.sort((a, b) => sort === "likes"
        ? b.likes.length - a.likes.length || b.time - a.time
        : b.time - a.time);

      document.getElementById("community-empty").hidden = items.length > 0;

      items.forEach(r => {
        const li = document.createElement("li");
        li.className = "post-item";
        li.id = "post-" + r.id;

        const head = document.createElement("p");
        head.id = "post-" + r.id + "-author";
        head.textContent = maskId(r.author) + " · " + r.meal + " · " + stars(r.score) + " · " + timeAgo(r.time);

        const body = document.createElement("p");
        body.id = "post-" + r.id + "-content";
        body.textContent = r.text;               // textContent: 입력 내용을 안전하게 표시

        // 공감 버튼: 이미 눌렀거나 내 글이면 비활성화
        const likeBtn = document.createElement("button");
        likeBtn.type = "button";
        likeBtn.id = "btn-post-" + r.id + "-like";
        const liked = r.likes.includes(currentUser);
        const mine = r.author === currentUser;
        likeBtn.textContent = (liked ? "💖 공감함 " : "🤍 공감 ") + r.likes.length;
        likeBtn.disabled = liked || mine;
        likeBtn.title = mine ? "내 글에는 공감할 수 없어요" : (liked ? "이미 공감했어요" : "");
        likeBtn.onclick = () => likePost(r.id);

        li.append(head, body, likeBtn);

        // 내 글이면 삭제 버튼
        if (mine) {
          const del = document.createElement("button");
          del.type = "button";
          del.id = "btn-post-" + r.id + "-delete";
          del.textContent = "삭제";
          del.onclick = () => deletePost(r.id);
          li.appendChild(del);
        }
        ul.appendChild(li);
      });
    }

    // ---------- 공감 (1인 1회) ----------
    function likePost(id) {
      const r = reviews.find(x => x.id === id);
      if (!r || r.author === currentUser || r.likes.includes(currentUser)) return; // 중복 방지
      r.likes.push(currentUser);
      saveReviews();
      refreshCommunity();                      // 목록 + TOP3 + 랭킹 즉시 갱신
    }

    // ---------- 삭제 ----------
    function deletePost(id) {
      if (!confirm("후기를 삭제할까요?")) return;
      reviews = reviews.filter(x => x.id !== id);
      saveReviews();
      refreshCommunity();
    }

    // ---------- 학우 평점 랭킹 (후기 점수 평균, 식사별) ----------
    function renderRanking() {
      const filter = document.getElementById("rating-filter-meal").value;
      const sort = document.getElementById("rating-sort").value;
      const map = { breakfast: "조식", lunch: "중식", dinner: "석식" };
      const todayMenu = getMenu(new Date());   // 랭킹 표에는 오늘의 메뉴를 표시
      const menuOf = { 조식: todayMenu.breakfast, 중식: todayMenu.lunch, 석식: todayMenu.dinner };

      let rows = ["조식", "중식", "석식"]
        .filter(m => filter === "all" || map[filter] === m)
        .map(m => {
          const list = reviews.filter(r => r.meal === m);
          const avg = list.length ? list.reduce((s, r) => s + r.score, 0) / list.length : 0;
          return { meal: m, menu: menuOf[m], avg: avg, count: list.length };
        });
      rows.sort((a, b) => sort === "low" ? a.avg - b.avg : b.avg - a.avg);

      const body = document.getElementById("rating-table-body");
      body.innerHTML = "";
      rows.forEach((row, i) => {
        const tr = document.createElement("tr");
        tr.id = "rank-row-" + (i + 1);
        [i + 1, row.meal + " (" + row.menu + ")", row.count ? row.avg.toFixed(1) : "-", row.count]
          .forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
        body.appendChild(tr);
      });
    }

    // ---------- 한 번에 갱신 ----------
    function refreshCommunity() { renderHot(); renderPosts(); renderRanking(); }

    // ---------- 후기 등록 ----------
    document.getElementById("review-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const text = document.getElementById("review-text").value.trim();
      const msg = document.getElementById("review-msg");
      if (text.length < 2) {
        msg.textContent = "후기를 2자 이상 입력해주세요."; msg.hidden = false; return;
      }
      reviews.push({
        id: Date.now(),
        author: currentUser,
        meal: document.getElementById("review-meal").value,
        score: Number(document.getElementById("review-score").value),
        text: text,
        time: Date.now(),
        likes: []
      });
      saveReviews();
      document.getElementById("review-text").value = "";
      document.getElementById("review-count").textContent = "0 / 100";
      msg.hidden = true;
      refreshCommunity();
    });

    // 글자 수 표시
    document.getElementById("review-text").addEventListener("input", function () {
      document.getElementById("review-count").textContent = this.value.length + " / 100";
    });

    // 정렬/필터 변경 시 다시 그리기
    ["community-sort", "community-meal-filter", "rating-filter-meal", "rating-sort"].forEach(id =>
      document.getElementById(id).addEventListener("change", refreshCommunity));

    // 로그인 시 현재 사용자 저장 (위 로그인 핸들러와 별개로 동작)
    document.getElementById("login-form").addEventListener("submit", function () {
      currentUser = document.getElementById("login-id").value.trim();
    });

    // 커뮤니티 화면 진입 시 최신 상태로 그리기
    document.getElementById("btn-go-community").addEventListener("click", refreshCommunity);

/* ==================================================================
   4. 설정 사이드바 동작: 비밀번호/닉네임 변경, 관리자 로그인 (데모용)
   ================================================================== */
    (function () {
      const $ = id => document.getElementById(id);
      const ADMIN_ID = "admin", ADMIN_PW = "admin1234";   // 데모용 관리자 계정 (바꿔서 사용)
      let uid = "";                                       // 로그인한 학번

      const load = k => JSON.parse(localStorage.getItem(k) || "{}");
      const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

      function msg(el, text, ok) {
        el.textContent = text; el.hidden = false;
        el.classList.toggle("ok", !!ok);
      }
      function refreshUser() {
        const nick = load("smartmeal_nicks")[uid] || "(미설정)";
        $("sidebar-user").textContent = "학번: " + uid + " / 닉네임: " + nick;
        $("nick-now").textContent = "현재 닉네임: " + nick;
      }

      // 사이드바 열기/닫기
      function openSide() {
        refreshUser();
        $("settings-sidebar").classList.add("open");
        $("sidebar-overlay").classList.add("open");
        $("settings-sidebar").setAttribute("aria-hidden", "false");
      }
      function closeSide() {
        $("settings-sidebar").classList.remove("open");
        $("sidebar-overlay").classList.remove("open");
        $("settings-sidebar").setAttribute("aria-hidden", "true");
      }
      $("btn-settings").onclick = openSide;
      $("btn-sidebar-close").onclick = closeSide;
      $("sidebar-overlay").onclick = closeSide;
      document.addEventListener("keydown", e => { if (e.key === "Escape") closeSide(); });

      // 메뉴 버튼 → 해당 입력창만 펼치기
      document.querySelectorAll(".side-menu-btn").forEach(btn => {
        btn.onclick = () => {
          const target = $(btn.dataset.panel);
          const wasHidden = target.hidden;
          document.querySelectorAll(".side-panel").forEach(p => p.hidden = true);
          target.hidden = !wasHidden;
        };
      });

      // 로그인 시 학번/비밀번호 기억 (처음 로그인이면 입력한 비밀번호가 등록됨)
      $("login-form").addEventListener("submit", function () {
        uid = $("login-id").value.trim();
        const pws = load("smartmeal_pws");
        if (!pws[uid]) { pws[uid] = $("login-pw").value; save("smartmeal_pws", pws); }
      });

      // 비밀번호 변경
      $("panel-pw").addEventListener("submit", function (e) {
        e.preventDefault();
        const pws = load("smartmeal_pws"), m = $("pw-msg");
        if ($("pw-current").value !== pws[uid]) return msg(m, "현재 비밀번호가 일치하지 않습니다.");
        if ($("pw-new").value.length < 4) return msg(m, "새 비밀번호는 4자 이상이어야 합니다.");
        if ($("pw-new").value !== $("pw-new2").value) return msg(m, "새 비밀번호가 서로 다릅니다.");
        pws[uid] = $("pw-new").value; save("smartmeal_pws", pws);
        this.reset(); msg(m, "비밀번호가 변경되었습니다.", true);
      });

      // 닉네임 변경
      $("panel-nick").addEventListener("submit", function (e) {
        e.preventDefault();
        const v = $("nick-new").value.trim(), m = $("nick-msg");
        if (v.length < 2) return msg(m, "닉네임은 2자 이상 입력해주세요.");
        const nicks = load("smartmeal_nicks");
        if (Object.entries(nicks).some(([k, n]) => n === v && k !== uid)) return msg(m, "이미 사용 중인 닉네임입니다.");
        nicks[uid] = v; save("smartmeal_nicks", nicks);
        this.reset(); refreshUser(); msg(m, "닉네임이 변경되었습니다.", true);
      });

      // 관리자 로그인
      $("panel-admin").addEventListener("submit", function (e) {
        e.preventDefault();
        const m = $("admin-msg");
        if ($("admin-id").value === ADMIN_ID && $("admin-pw").value === ADMIN_PW) {
          this.reset(); this.hidden = true; m.hidden = true;
          $("admin-area").hidden = false;
        } else msg(m, "관리자 아이디 또는 비밀번호가 올바르지 않습니다.");
      });
      $("btn-admin-logout").onclick = () => { $("admin-area").hidden = true; };
    })();

/* ==================================================================
   5. QR 생성 라이브러리 (Kazuhiko Arase QRCode, MIT License)
   ================================================================== */
/* QR 생성 라이브러리: Kazuhiko Arase QRCode for JavaScript (MIT License) */
(function(){
const __defs={},__cache={};
function __req(n){n=n.replace(/^\.\//,"").replace(/\.js$/,"");if(__cache[n])return __cache[n].exports;const m={exports:{}};__cache[n]=m;__defs[n](m,m.exports,__req);return m.exports;}
__defs["QR8bitByte"]=function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

};
__defs["QRBitBuffer"]=function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

};
__defs["QRErrorCorrectLevel"]=function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


};
__defs["QRMaskPattern"]=function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

};
__defs["QRMath"]=function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

};
__defs["QRMode"]=function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

};
__defs["QRPolynomial"]=function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

};
__defs["QRRSBlock"]=function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

};
__defs["QRUtil"]=function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

};
__defs["index"]=function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

};
window.SmartQR=__req("index");
window.SmartQR.ECL=__req("QRErrorCorrectLevel");
})();

/* ==================================================================
   6. 정기권 QR 스캔 → 1회 차감 + 알림 (데모)
   ================================================================== */
    // =====================================================================
    // 정기권 QR: QR을 스캔하면 정기권이 1회 차감되고 알림이 뜸
    // ※ 데모: 한 화면 안에서 '직원 스캔'을 흉내 냄 (실제 서비스는 서버가 검증·차감)
    // =====================================================================
    (function () {
      const $ = id => document.getElementById(id);
      const QR_LIFETIME = 60;            // QR 유효 시간(초): 캡처해서 돌려쓰는 것을 막음
      let current = null;                // { token, text, expiresAt, used }
      let timerId = null;
      let toastTimer = null;

      // ---------- 무작위 일회용 토큰 ----------
      function makeToken() {
        const a = new Uint8Array(8);
        (window.crypto || window.msCrypto).getRandomValues(a);
        return Array.from(a, b => b.toString(16).padStart(2, "0")).join("");
      }

      // ---------- QR을 SVG로 그리기 ----------
      function drawQR(text) {
        const qr = new window.SmartQR(-1, window.SmartQR.ECL.M);
        qr.addData(text);
        qr.make();
        const n = qr.getModuleCount(), quiet = 4;
        let path = "";
        for (let r = 0; r < n; r++)
          for (let c = 0; c < n; c++)
            if (qr.isDark(r, c)) path += "M" + (c + quiet) + " " + (r + quiet) + "h1v1h-1z";
        const size = n + quiet * 2;
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size +
               '" shape-rendering="crispEdges" role="img" aria-label="정기권 QR 코드">' +
               '<rect width="100%" height="100%" fill="#fff"/><path d="' + path + '" fill="#23272f"/></svg>';
      }

      // ---------- 알림(토스트) ----------
      function toast(text, type) {
        const t = $("qr-toast");
        t.textContent = text;
        t.className = "show " + (type || "ok");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { t.className = ""; }, 4000);
      }

      // ---------- 화면 상태 ----------
      function setView(view) {   // "qr" | "empty" | "done"
        $("qr-view-qr").hidden = view !== "qr";
        $("qr-view-empty").hidden = view !== "empty";
        $("qr-view-done").hidden = view !== "done";
      }

      function stopTimer() { clearInterval(timerId); timerId = null; }

      // ---------- 새 QR 발급 ----------
      function issueQR() {
        stopTimer();
        const uid = (typeof currentUser === "string" && currentUser) || "guest";
        const token = makeToken();
        current = {
          token: token,
          text: "SMARTMEAL|" + uid + "|" + token,
          expiresAt: Date.now() + QR_LIFETIME * 1000,
          used: false
        };
        $("qr-image").innerHTML = drawQR(current.text);
        $("qr-code-text").textContent = "코드: " + token.slice(0, 4).toUpperCase() + "-" + token.slice(4, 8).toUpperCase();
        $("qr-image").classList.remove("expired");
        setView("qr");
        tick();
        timerId = setInterval(tick, 500);
      }

      function tick() {
        if (!current) return;
        const left = Math.max(0, Math.ceil((current.expiresAt - Date.now()) / 1000));
        $("qr-timer").textContent = "유효시간 " + left + "초";
        $("qr-bar-fill").style.width = (left / QR_LIFETIME * 100) + "%";
        if (left <= 0) {         // 만료되면 자동으로 새 QR 발급
          issueQR();
        }
      }

      function updateRemainLabels() {
        const t = "남은 횟수: " + passRemain + "회";
        $("qr-remain").textContent = t;
        $("qr-done-remain").textContent = t;
      }

      // ---------- 열기 / 닫기 ----------
      function openQR() {
        updateRemainLabels();
        $("qr-modal").hidden = false;
        if (passRemain > 0) issueQR(); else setView("empty");
      }
      function closeQR() {
        stopTimer();
        current = null;
        $("qr-modal").hidden = true;
      }

      // ---------- 스캔 처리(서버가 하는 일을 흉내): 검증 → 차감 → 알림 ----------
      function redeem(scannedText) {
        if (!current || scannedText !== current.text) {
          toast("❌ 유효하지 않은 QR입니다.", "err"); return false;
        }
        if (current.used) {
          toast("⚠️ 이미 사용된 QR입니다. 차감되지 않았어요.", "err"); return false;
        }
        if (Date.now() > current.expiresAt) {
          toast("⌛ 만료된 QR입니다. 새 QR을 받아주세요.", "err"); return false;
        }
        if (passRemain <= 0) {
          toast("❌ 남은 정기권이 없습니다.", "err"); return false;
        }
        current.used = true;      // 일회용 처리 + 차감을 한 번에
        passRemain--;
        updatePassUI();           // 메인/월간/정기권 화면의 남은 횟수도 함께 갱신
        updateRemainLabels();
        stopTimer();
        const msg = "정기권 1회가 차감되었습니다. 남은 횟수 " + passRemain + "회";
        $("qr-done-text").textContent = msg;
        setView("done");
        toast("✅ " + msg, "ok");
        return true;
      }

      // ---------- 버튼 연결 ----------
      $("btn-qr").onclick = openQR;
      $("btn-qr-close").onclick = closeQR;
      $("qr-modal-bg").onclick = closeQR;
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("qr-modal").hidden) closeQR(); });
      $("btn-qr-refresh").onclick = issueQR;
      $("btn-qr-scan").onclick = () => { if (current) redeem(current.text); };   // 직원이 QR을 찍는 상황 흉내
      $("btn-qr-rescan").onclick = () => { if (current) redeem(current.text); }; // 같은 QR을 또 찍어보기(중복 차감 방지 확인)
      $("btn-qr-next").onclick = () => { if (passRemain > 0) issueQR(); else setView("empty"); };
      $("btn-qr-buy").onclick = () => { closeQR(); showScreen("screen-pass"); };
    })();

/* ==================================================================
   7. 앱 화면: 식권 카드 / 지금 식사 표시 / 비밀번호 보기 / 하단 탭
   ================================================================== */
    (function () {
      const $ = id => document.getElementById(id);
      const now = new Date();
      const hour = now.getHours();
      const key = hour < 10 ? "breakfast" : hour < 14 ? "lunch" : "dinner";
      const names = { breakfast: "조식", lunch: "중식", dinner: "석식" };

      $("ticket-meal").textContent = "오늘의 " + names[key];
      $("ticket-date").textContent = (now.getMonth() + 1) + "월 " + now.getDate() + "일";
      $("ticket-menu").textContent = getMenu(now)[key];
      $("meal-" + key).classList.add("now");

      $("btn-pw-show").onclick = function () {
        const hidden = $("login-pw").type === "password";
        $("login-pw").type = hidden ? "text" : "password";
        this.textContent = hidden ? "숨김" : "보기";
      };

      // 하단 탭을 누르면 원래 있던 버튼을 대신 눌러 줌
      document.querySelectorAll("#tab-bar button").forEach(tab => {
        tab.onclick = () => { $(tab.dataset.go).click(); window.scrollTo(0, 0); };
      });
    })();
