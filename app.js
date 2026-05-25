const venues = [
  {
    id: "aonami",
    name: "炉端 青波",
    genre: "炉端焼き",
    price: "mid",
    priceLabel: "4,000-5,000円",
    mood: "quiet",
    moodLabel: "落ち着く",
    walk: 4,
    rating: 4.6,
    baseScore: 94,
    tags: ["一杯目が早い", "魚介", "カウンター"],
    areas: ["新橋", "東京駅"],
    map: {
      "新橋": { x: 46, y: 42 },
      "東京駅": { x: 53, y: 48 },
      default: { x: 48, y: 45 }
    },
    reason: "駅から近く、焼き魚と日本酒で軽く始めやすい店。会話しやすい席が多く、初回の一軒目に向いています。"
  },
  {
    id: "minato",
    name: "角打ち 湊",
    genre: "立ち飲み",
    price: "low",
    priceLabel: "2,000-3,000円",
    mood: "casual",
    moodLabel: "気軽",
    walk: 3,
    rating: 4.2,
    baseScore: 89,
    tags: ["安め", "短時間", "地酒"],
    areas: ["新橋", "横浜"],
    map: {
      "新橋": { x: 62, y: 35 },
      "横浜": { x: 34, y: 56 },
      default: { x: 62, y: 36 }
    },
    reason: "短時間でも入りやすく、価格を抑えて数品つまめます。二軒目の前に様子を見る使い方にも合います。"
  },
  {
    id: "tomoshibi",
    name: "路地裏 ビストロ灯",
    genre: "ワイン居酒屋",
    price: "mid",
    priceLabel: "5,000-6,000円",
    mood: "quiet",
    moodLabel: "落ち着く",
    walk: 7,
    rating: 4.7,
    baseScore: 92,
    tags: ["ワイン", "少人数", "料理重視"],
    areas: ["渋谷", "東京駅"],
    map: {
      "渋谷": { x: 38, y: 58 },
      "東京駅": { x: 66, y: 38 },
      default: { x: 46, y: 52 }
    },
    reason: "料理の満足度が高く、騒がしすぎない雰囲気。少人数でゆっくり話したい時の候補になります。"
  },
  {
    id: "neon",
    name: "大衆酒場 ネオン横丁",
    genre: "大衆酒場",
    price: "low",
    priceLabel: "2,500-3,500円",
    mood: "lively",
    moodLabel: "にぎやか",
    walk: 6,
    rating: 4.1,
    baseScore: 86,
    tags: ["大人数", "串焼き", "活気"],
    areas: ["渋谷", "新橋", "横浜"],
    map: {
      "渋谷": { x: 70, y: 30 },
      "新橋": { x: 32, y: 63 },
      "横浜": { x: 69, y: 64 },
      default: { x: 66, y: 42 }
    },
    reason: "席数が多く、合流が増えても使いやすいタイプ。にぎやかに飲みたい時の初手として便利です。"
  },
  {
    id: "kohaku",
    name: "発酵酒場 こはく",
    genre: "創作和食",
    price: "mid",
    priceLabel: "4,500-6,000円",
    mood: "quiet",
    moodLabel: "落ち着く",
    walk: 9,
    rating: 4.8,
    baseScore: 91,
    tags: ["日本酒", "発酵料理", "予約向き"],
    areas: ["東京駅", "横浜"],
    map: {
      "東京駅": { x: 35, y: 64 },
      "横浜": { x: 53, y: 44 },
      default: { x: 36, y: 62 }
    },
    reason: "日本酒と小皿料理の組み合わせが強く、食事寄りの飲みに合います。少し歩いても満足度を取りたい時に向いています。"
  },
  {
    id: "beer-room",
    name: "クラフト麦酒室",
    genre: "ビアバー",
    price: "mid",
    priceLabel: "3,500-5,000円",
    mood: "casual",
    moodLabel: "気軽",
    walk: 5,
    rating: 4.4,
    baseScore: 88,
    tags: ["クラフトビール", "一人飲み", "軽食"],
    areas: ["渋谷", "横浜"],
    map: {
      "渋谷": { x: 76, y: 72 },
      "横浜": { x: 42, y: 34 },
      default: { x: 72, y: 66 }
    },
    reason: "ビールの選択肢が多く、一人でもグループでも入りやすい雰囲気。待ち合わせ前の一杯にも使えます。"
  }
];

const state = {
  location: "新橋",
  price: "all",
  mood: "all",
  sort: "recommend",
  selectedVenueId: "aonami"
};

const form = document.querySelector("#search-form");
const input = document.querySelector("#location-input");
const areaLabel = document.querySelector("#area-label");
const mapArea = document.querySelector("#map-area");
const resultCount = document.querySelector("#result-count");
const results = document.querySelector("#results");
const insight = document.querySelector("#insight");
const mapCanvas = document.querySelector("#map-canvas");

function normalizeLocation(value) {
  return value.trim() || "現在地";
}

function scoreVenue(venue) {
  const areaBonus = venue.areas.some((area) => state.location.includes(area) || area.includes(state.location)) ? 12 : 0;
  const walkBonus = Math.max(0, 10 - venue.walk);
  return venue.baseScore + areaBonus + walkBonus;
}

function filteredVenues() {
  const filtered = venues
    .filter((venue) => state.price === "all" || venue.price === state.price)
    .filter((venue) => state.mood === "all" || venue.mood === state.mood)
    .map((venue) => ({ ...venue, score: scoreVenue(venue) }));

  return filtered.sort((a, b) => {
    if (state.sort === "walk") return a.walk - b.walk;
    if (state.sort === "rating") return b.rating - a.rating;
    return b.score - a.score;
  });
}

function getAreaKey() {
  return ["新橋", "渋谷", "東京駅", "横浜"].find((area) => state.location.includes(area)) || "default";
}

function getMapPoint(venue) {
  const areaKey = getAreaKey();
  return venue.map[areaKey] || venue.map.default;
}

function renderMap(list) {
  mapCanvas.querySelectorAll(".map-pin, .map-popover").forEach((node) => node.remove());

  list.forEach((venue, index) => {
    const point = getMapPoint(venue);
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = `map-pin${venue.id === state.selectedVenueId ? " primary" : ""}`;
    pin.style.left = `${point.x}%`;
    pin.style.top = `${point.y}%`;
    pin.setAttribute("aria-label", `${venue.name}を選択`);
    pin.dataset.venueId = venue.id;
    pin.innerHTML = `<span>${index + 1}</span>`;
    mapCanvas.append(pin);

    if (venue.id === state.selectedVenueId) {
      const label = document.createElement("div");
      label.className = "map-popover";
      label.style.left = `${point.x > 55 ? Math.max(point.x - 48, 4) : point.x + 5}%`;
      label.style.top = `${Math.max(point.y - 12, 6)}%`;
      label.innerHTML = `<strong>${venue.name}</strong><span>${venue.genre} · 徒歩${venue.walk}分</span>`;
      mapCanvas.append(label);
    }
  });
}

function selectedVenueFrom(list) {
  return list.find((venue) => venue.id === state.selectedVenueId) || list[0];
}

function render() {
  const list = filteredVenues();
  if (list.length && !list.some((venue) => venue.id === state.selectedVenueId)) {
    state.selectedVenueId = list[0].id;
  }

  areaLabel.textContent = state.location;
  mapArea.textContent = state.location;
  resultCount.textContent = `${list.length}件`;

  if (list.length === 0) {
    results.innerHTML = '<div class="empty">条件に合う候補がありません。価格帯または雰囲気を広げてください。</div>';
    renderMap([]);
    insight.textContent = "表示できるダミー店舗がありません。条件を広げると、地図上の候補ピンも再表示されます。";
    return;
  }

  results.innerHTML = list.map((venue) => `
    <article class="venue${venue.id === state.selectedVenueId ? " selected" : ""}" data-venue-id="${venue.id}" tabindex="0">
      <div>
        <h3>${venue.name}</h3>
        <div class="venue-meta">
          <span>${venue.genre}</span>
          <span>徒歩${venue.walk}分</span>
          <span>${venue.priceLabel}</span>
          <span>評価 ${venue.rating.toFixed(1)}</span>
        </div>
        <div class="venue-tags">
          <span>${venue.moodLabel}</span>
          ${venue.tags.map((tag) => `<span>${tag}</span>`).join("")}
        </div>
        <p class="reason">${venue.reason}</p>
      </div>
      <div class="score">
        <div>${venue.score}<small>match</small></div>
      </div>
    </article>
  `).join("");

  const selected = selectedVenueFrom(list);
  insight.textContent = `${selected.name}を地図上で選択中。${state.location}の中心地点から徒歩${selected.walk}分想定で、${selected.moodLabel}雰囲気の候補として表示しています。これはAPIなしの固定ダミー座標です。`;
  renderMap(list);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  state.location = normalizeLocation(input.value);
  state.selectedVenueId = null;
  render();
});

document.querySelectorAll("[data-location]").forEach((button) => {
  button.addEventListener("click", () => {
    state.location = button.dataset.location;
    input.value = state.location;
    state.selectedVenueId = null;
    render();
  });
});

document.querySelectorAll(".segmented").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state[group.dataset.filter] = button.dataset.value;
    group.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
    state.selectedVenueId = null;
    render();
  });
});

results.addEventListener("click", (event) => {
  const venue = event.target.closest(".venue");
  if (!venue) return;
  state.selectedVenueId = venue.dataset.venueId;
  render();
});

results.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const venue = event.target.closest(".venue");
  if (!venue) return;
  event.preventDefault();
  state.selectedVenueId = venue.dataset.venueId;
  render();
});

mapCanvas.addEventListener("click", (event) => {
  const pin = event.target.closest(".map-pin");
  if (!pin) return;
  state.selectedVenueId = pin.dataset.venueId;
  render();
});

render();
