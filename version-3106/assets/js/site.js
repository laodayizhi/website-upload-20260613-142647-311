(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function rootPath() {
        return document.body ? (document.body.getAttribute("data-root") || ".") : ".";
    }

    function fullPath(path) {
        var root = rootPath();
        if (!path) {
            return root + "/index.html";
        }
        return root + "/" + path.replace(/^\.\//, "");
    }

    function normalizeText(text) {
        return String(text || "").toLowerCase().replace(/\s+/g, " ").trim();
    }

    function buildSearchResult(item) {
        var link = document.createElement("a");
        link.className = "search-item";
        link.href = fullPath(item.url);

        var img = document.createElement("img");
        img.src = fullPath(item.image);
        img.alt = item.title;
        link.appendChild(img);

        var info = document.createElement("span");
        var title = document.createElement("span");
        title.className = "search-title";
        title.textContent = item.title;
        var meta = document.createElement("span");
        meta.className = "search-meta";
        meta.textContent = item.meta;
        info.appendChild(title);
        info.appendChild(meta);
        link.appendChild(info);
        return link;
    }

    function bindSearchBox(box) {
        var input = box.querySelector("input");
        var panel = box.querySelector(".search-panel");
        if (!input || !panel) {
            return;
        }

        function render() {
            var query = normalizeText(input.value);
            panel.innerHTML = "";
            if (!query) {
                panel.classList.remove("is-open");
                return;
            }
            var data = window.MOVIE_SEARCH_DATA || [];
            var results = data.filter(function (item) {
                return normalizeText(item.title + " " + item.meta + " " + item.tags).indexOf(query) !== -1;
            }).slice(0, 8);

            if (results.length) {
                results.forEach(function (item) {
                    panel.appendChild(buildSearchResult(item));
                });
            } else {
                var empty = document.createElement("div");
                empty.className = "search-empty";
                empty.textContent = "没有找到相关影片";
                panel.appendChild(empty);
            }
            panel.classList.add("is-open");
        }

        input.addEventListener("input", render);
        input.addEventListener("focus", render);
        document.addEventListener("click", function (event) {
            if (!box.contains(event.target)) {
                panel.classList.remove("is-open");
            }
        });
    }

    function bindHero() {
        var hero = document.querySelector(".hero");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        var next = hero.querySelector("[data-hero-next]");
        var prev = hero.querySelector("[data-hero-prev]");
        var active = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            active = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("is-active", i === active);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("is-active", i === active);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(active + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener("click", function () {
                show(i);
                start();
            });
        });
        if (next) {
            next.addEventListener("click", function () {
                show(active + 1);
                start();
            });
        }
        if (prev) {
            prev.addEventListener("click", function () {
                show(active - 1);
                start();
            });
        }
        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function bindMobileMenu() {
        var toggle = document.querySelector(".mobile-toggle");
        var panel = document.querySelector(".mobile-panel");
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener("click", function () {
            panel.classList.toggle("is-open");
        });
    }

    function bindFilters() {
        var grid = document.querySelector("[data-filter-grid]");
        if (!grid) {
            return;
        }
        var input = document.querySelector("[data-filter-input]");
        var year = document.querySelector("[data-filter-year]");
        var type = document.querySelector("[data-filter-type]");
        var region = document.querySelector("[data-filter-region]");
        var cards = Array.prototype.slice.call(grid.querySelectorAll(".movie-card"));
        var empty = document.querySelector(".empty-filter");

        function match(card) {
            var q = normalizeText(input ? input.value : "");
            var text = normalizeText(card.getAttribute("data-title") + " " + card.getAttribute("data-keywords"));
            var yearValue = year ? year.value : "";
            var typeValue = type ? type.value : "";
            var regionValue = region ? region.value : "";
            if (q && text.indexOf(q) === -1) {
                return false;
            }
            if (yearValue && card.getAttribute("data-year") !== yearValue) {
                return false;
            }
            if (typeValue && card.getAttribute("data-type") !== typeValue) {
                return false;
            }
            if (regionValue && card.getAttribute("data-region") !== regionValue) {
                return false;
            }
            return true;
        }

        function apply() {
            var shown = 0;
            cards.forEach(function (card) {
                var ok = match(card);
                card.style.display = ok ? "block" : "none";
                if (ok) {
                    shown += 1;
                }
            });
            if (empty) {
                empty.style.display = shown ? "none" : "block";
            }
        }

        [input, year, type, region].forEach(function (el) {
            if (el) {
                el.addEventListener("input", apply);
                el.addEventListener("change", apply);
            }
        });
        apply();
    }

    window.createMoviePlayer = function (sourceUrl) {
        var video = document.getElementById("movie-video");
        var trigger = document.getElementById("play-trigger");
        var frame = document.getElementById("player-frame");
        if (!video || !trigger || !frame || !sourceUrl) {
            return;
        }
        var initialized = false;
        var hlsInstance = null;

        function load() {
            if (initialized) {
                return;
            }
            initialized = true;
            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
                hlsInstance.loadSource(sourceUrl);
                hlsInstance.attachMedia(video);
            } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = sourceUrl;
            } else {
                video.src = sourceUrl;
            }
        }

        function play() {
            load();
            trigger.classList.add("is-hidden");
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
                promise.catch(function () {
                    trigger.classList.remove("is-hidden");
                });
            }
        }

        trigger.addEventListener("click", function (event) {
            event.preventDefault();
            play();
        });
        frame.addEventListener("click", function (event) {
            if (event.target === frame) {
                play();
            }
        });
        video.addEventListener("play", function () {
            trigger.classList.add("is-hidden");
        });
        video.addEventListener("pause", function () {
            if (video.currentTime === 0 || video.ended) {
                trigger.classList.remove("is-hidden");
            }
        });
        window.addEventListener("beforeunload", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };

    ready(function () {
        Array.prototype.slice.call(document.querySelectorAll(".search-box")).forEach(bindSearchBox);
        bindHero();
        bindMobileMenu();
        bindFilters();
    });
}());
