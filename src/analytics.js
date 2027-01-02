(function () {
  var MEASUREMENT_ID = "G-29FNDWH826";
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });

  var cleanUrl = window.location.origin + window.location.pathname;
  var cleanReferrer = "";
  if (document.referrer) {
    try {
      var ref = new URL(document.referrer);
      cleanReferrer = ref.origin + ref.pathname;
    } catch (error) {
      cleanReferrer = "";
    }
  }

  gtag("set", {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    restricted_data_processing: true,
    page_location: cleanUrl,
    page_path: window.location.pathname,
    page_referrer: cleanReferrer,
  });
  gtag("js", new Date());

  gtag("config", MEASUREMENT_ID, {
    page_location: cleanUrl,
    page_path: window.location.pathname,
    page_referrer: cleanReferrer,
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    npa: 1,
  });

  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  document.head.appendChild(script);
})();
