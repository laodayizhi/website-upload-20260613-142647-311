(function() {
  function attach(video, source) {
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source;
      return null;
    }
    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
      return hls;
    }
    video.src = source;
    return null;
  }

  window.initMoviePlayer = function(frameId, source) {
    var frame = document.getElementById(frameId);
    if (!frame) {
      return;
    }
    var video = frame.querySelector("video");
    var button = frame.querySelector(".play-shield");
    var loaded = false;
    var engine = null;

    function start() {
      if (!video) {
        return;
      }
      if (!loaded) {
        engine = attach(video, source);
        loaded = true;
      }
      frame.classList.add("is-playing");
      var playTask = video.play();
      if (playTask && typeof playTask.catch === "function") {
        playTask.catch(function() {
          frame.classList.remove("is-playing");
        });
      }
    }

    if (button) {
      button.addEventListener("click", start);
    }
    if (video) {
      video.addEventListener("click", function() {
        if (video.paused) {
          start();
        }
      });
      video.addEventListener("playing", function() {
        frame.classList.add("is-playing");
      });
      video.addEventListener("ended", function() {
        frame.classList.remove("is-playing");
      });
      window.addEventListener("beforeunload", function() {
        if (engine && typeof engine.destroy === "function") {
          engine.destroy();
        }
      });
    }
  };
}());
