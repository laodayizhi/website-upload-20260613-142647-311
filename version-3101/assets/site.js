(function() {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function setupNavigation() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    if (!header || !toggle) {
      return;
    }
    toggle.addEventListener("click", function() {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function setupHero() {
    var slider = document.querySelector("[data-hero-slider]");
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
    if (slides.length < 2) {
      return;
    }
    var current = 0;
    var timer = null;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function(slide, idx) {
        slide.classList.toggle("active", idx === current);
      });
      dots.forEach(function(dot, idx) {
        dot.classList.toggle("active", idx === current);
      });
    }
    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function() {
        show(current + 1);
      }, 5200);
    }
    dots.forEach(function(dot, idx) {
      dot.addEventListener("click", function() {
        show(idx);
        restart();
      });
    });
    restart();
  }

  function setupFilters() {
    var grids = Array.prototype.slice.call(document.querySelectorAll("[data-filter-grid]"));
    if (!grids.length) {
      return;
    }
    var keyword = document.querySelector("[data-filter-keyword]");
    var year = document.querySelector("[data-filter-year]");
    var type = document.querySelector("[data-filter-type]");
    var state = document.querySelector("[data-filter-state]");

    if (keyword && keyword.hasAttribute("data-url-query")) {
      var params = new URLSearchParams(window.location.search);
      var value = params.get(keyword.getAttribute("data-url-query"));
      if (value) {
        keyword.value = value;
      }
    }

    function populate(select, field) {
      if (!select || select.options.length > 1) {
        return;
      }
      var values = [];
      grids.forEach(function(grid) {
        Array.prototype.slice.call(grid.querySelectorAll("[data-search-card]")).forEach(function(card) {
          var value = card.getAttribute(field);
          if (value && values.indexOf(value) === -1) {
            values.push(value);
          }
        });
      });
      values.sort().reverse().forEach(function(value) {
        var option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });
    }

    populate(year, "data-year");
    populate(type, "data-type");

    function apply() {
      var q = normalize(keyword ? keyword.value : "");
      var y = normalize(year ? year.value : "");
      var t = normalize(type ? type.value : "");
      var visible = 0;
      grids.forEach(function(grid) {
        Array.prototype.slice.call(grid.querySelectorAll("[data-search-card]")).forEach(function(card) {
          var haystack = normalize([
            card.getAttribute("data-title"),
            card.getAttribute("data-year"),
            card.getAttribute("data-type"),
            card.getAttribute("data-region"),
            card.getAttribute("data-genre"),
            card.getAttribute("data-tags")
          ].join(" "));
          var matchKeyword = !q || haystack.indexOf(q) !== -1;
          var matchYear = !y || normalize(card.getAttribute("data-year")) === y;
          var matchType = !t || normalize(card.getAttribute("data-type")) === t;
          var show = matchKeyword && matchYear && matchType;
          card.hidden = !show;
          if (show) {
            visible += 1;
          }
        });
      });
      if (state) {
        state.textContent = visible ? "匹配结果已更新" : "没有找到匹配影片";
      }
    }

    [keyword, year, type].forEach(function(control) {
      if (control) {
        control.addEventListener("input", apply);
        control.addEventListener("change", apply);
      }
    });
    apply();
  }

  ready(function() {
    setupNavigation();
    setupHero();
    setupFilters();
  });
}());
