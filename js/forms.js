(function () {
  "use strict";

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  var STORAGE_KEY = "src_utm_params";

  function captureUtmParams() {
    var params = new URLSearchParams(window.location.search);
    var found = {};
    var hasAny = false;
    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) {
        found[key] = value;
        hasAny = true;
      }
    });
    if (hasAny) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
      } catch (e) {
        /* storage unavailable — ignore */
      }
    }
  }

  function getStoredUtmParams() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function setFormStatus(form, message, isError) {
    var status = form.querySelector(".form-status");
    if (!status) {
      status = document.createElement("p");
      status.className = "form-status";
      form.appendChild(status);
    }
    status.textContent = message;
    status.style.color = isError ? "#c0392b" : "#0d2b45";
    status.style.marginTop = "10px";
    status.style.fontSize = "0.85rem";
  }

  function handleSubmit(event) {
    var form = event.target;
    if (!form.matches("[data-lead-form]")) return;
    event.preventDefault();

    var submitBtn = form.querySelector('button[type="submit"]');
    var originalText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    var formData = new FormData(form);
    var data = {};
    formData.forEach(function (value, key) {
      data[key] = value;
    });

    var utm = getStoredUtmParams();
    data.utm_source = utm.utm_source || data.utm_source || "";

    fetch("/api/submit-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok && result.body.ok) {
          form.reset();
          setFormStatus(form, "Thanks — your request was submitted. We respond by the next business day.", false);
        } else {
          setFormStatus(form, "Something went wrong submitting your request. Please call (866) 958-8773.", true);
        }
      })
      .catch(function () {
        setFormStatus(form, "Something went wrong submitting your request. Please call (866) 958-8773.", true);
      })
      .finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      });
  }

  captureUtmParams();
  document.addEventListener("submit", handleSubmit);
})();
