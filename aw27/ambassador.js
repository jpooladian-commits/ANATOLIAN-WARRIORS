(() => {

    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwaSE1hwWRN8XJsBe145NDixmUUsMshjfaa2q5cBo3aEVG-YzDqbIMjsiQuNjRMymck/exec";
    const RECAPTCHA_SITE_KEY = "6Lfq_aIsAAAAAHAsKLhnjEfRAJ05JIeHgDiNH7DY";

    const form = document.getElementById("ambassadorForm");
    const successMessage = document.getElementById("successMessage");
    const errorMessage = document.getElementById("errorMessage");
    const errorText = document.getElementById("errorText");
    const loadingMessage = document.getElementById("loadingMessage");
    const submitBtn = document.getElementById("submitBtn");
    const submitSecondsField = document.getElementById("submitSeconds");
    const recaptchaTokenField = document.getElementById("recaptchaToken");

    const pageLoadTime = Date.now();

    const FILE_LIMITS = {
      photo: 10 * 1024 * 1024,
      training_video: 25 * 1024 * 1024,
      intro_video: 25 * 1024 * 1024
    };

    function showLoading(state) {
      if (state) {
        loadingMessage.classList.add("show");
        submitBtn.disabled = true;
      } else {
        loadingMessage.classList.remove("show");
        submitBtn.disabled = false;
      }
    }

    function showSuccess() {
      errorMessage.classList.remove("show");
      successMessage.classList.add("show");
      successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function showError(message) {
      successMessage.classList.remove("show");
      errorText.textContent = message || "Something went wrong. Please try again.";
      errorMessage.classList.add("show");
      errorMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function validateFiles() {
      const photo = document.getElementById("photo").files[0];
      const trainingVideo = document.getElementById("training_video").files[0];
      const introVideo = document.getElementById("intro_video").files[0];

      if (photo && photo.size > FILE_LIMITS.photo) {
        throw new Error("Professional photo file is too large. Max 10 MB.");
      }
      if (trainingVideo && trainingVideo.size > FILE_LIMITS.training_video) {
        throw new Error("Training video file is too large. Max 25 MB.");
      }
      if (introVideo && introVideo.size > FILE_LIMITS.intro_video) {
        throw new Error("Introduction video file is too large. Max 25 MB.");
      }
    }

    function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        if (!file) {
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result || "";
          const base64 = String(result).split(",")[1] || "";
          resolve({
            name: file.name,
            mimeType: file.type || "application/octet-stream",
            base64: base64
          });
        };
        reader.onerror = () => reject(new Error("File reading failed."));
        reader.readAsDataURL(file);
      });
    }

    function getMultiValues(name) {
      return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(el => el.value);
    }

    async function getRecaptchaToken() {
      if (!window.grecaptcha) {
        throw new Error("reCAPTCHA could not be loaded.");
      }

      return new Promise((resolve, reject) => {
        grecaptcha.ready(async () => {
          try {
            const token = await grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "ambassador_submit" });
            resolve(token);
          } catch (err) {
            reject(new Error("reCAPTCHA token could not be generated."));
          }
        });
      });
    }

    async function buildPayload() {
      validateFiles();

      const photoFile = document.getElementById("photo").files[0];
      const trainingVideoFile = document.getElementById("training_video").files[0];
      const introVideoFile = document.getElementById("intro_video").files[0];

      const [photo, trainingVideo, introVideo] = await Promise.all([
        fileToBase64(photoFile),
        fileToBase64(trainingVideoFile),
        fileToBase64(introVideoFile)
      ]);

      const recaptchaToken = await getRecaptchaToken();
      recaptchaTokenField.value = recaptchaToken;
      submitSecondsField.value = Math.floor((Date.now() - pageLoadTime) / 1000);

      const fd = new FormData(form);

      return {
        full_name: fd.get("full_name") || "",
        preferred_name: fd.get("preferred_name") || "",
        date_of_birth: fd.get("date_of_birth") || "",
        age: fd.get("age") || "",
        gender: fd.get("gender") || "",
        nationality: fd.get("nationality") || "",
        country_residence: fd.get("country_residence") || "",
        city_residence: fd.get("city_residence") || "",
        email: fd.get("email") || "",
        whatsapp: fd.get("whatsapp") || "",
        instagram: fd.get("instagram") || "",
        website: fd.get("website") || "",
        discipline: fd.get("discipline") || "",
        discipline_other: fd.get("discipline_other") || "",
        experience_years: fd.get("experience_years") || "",
        current_level: fd.get("current_level") || "",
        achievements: fd.get("achievements") || "",
        international_competitions: fd.get("international_competitions") || "",
        international_competitions_list: fd.get("international_competitions_list") || "",
        why_ambassador: fd.get("why_ambassador") || "",
        strong_candidate: fd.get("strong_candidate") || "",
        promotion_plan: fd.get("promotion_plan") || "",
        brand_experience: fd.get("brand_experience") || "",
        brand_experience_details: fd.get("brand_experience_details") || "",
        followers: fd.get("followers") || "",
        video_quality: fd.get("video_quality") || "",
        publish_content: fd.get("publish_content") || "",
        content_type: getMultiValues("content_type"),
        passport: fd.get("passport") || "",
        travel_available: fd.get("travel_available") || "",
        media_participation: fd.get("media_participation") || "",
        rules_agreement: fd.get("rules_agreement") || "",
        additional_links: fd.get("additional_links") || "",
        support_type: getMultiValues("support_type"),
        experience_type: getMultiValues("experience_type"),
        suggestions: fd.get("suggestions") || "",
        confirm_accuracy: fd.get("confirm_accuracy") ? true : false,
        promo_usage: fd.get("promo_usage") ? true : false,
        selection_understanding: fd.get("selection_understanding") ? true : false,
        website_hp: fd.get("website_hp") || "",
        submitSeconds: Number(submitSecondsField.value || 0),
        recaptchaToken: recaptchaTokenField.value || "",
        files: {
          photo: photo,
          trainingVideo: trainingVideo,
          introVideo: introVideo
        }
      };
    }

    async function submitApplication(payload) {
      const response = await fetch(WEB_APP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("We could not confirm receipt. Check with the team before resubmitting.");
      const text = await response.text();

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error("Invalid response from server.");
      }

      return data;
    }

    form.addEventListener("submit", async function(e) {
      e.preventDefault();
      errorMessage.classList.remove("show");
      successMessage.classList.remove("show");

      if (!form.reportValidity()) {
        form.querySelector(":invalid")?.focus();
        return;
      }

      try {
        showLoading(true);

        const payload = await buildPayload();
        const result = await submitApplication(payload);

        showLoading(false);

        if (result && result.success === true) {
          form.reset();
          showSuccess();
        } else {
          const serverMessage = result?.message || "Submission failed.";
          showError(serverMessage);
        }
      } catch (err) {
        showLoading(false);
        showError(err instanceof TypeError ? "We could not confirm receipt. Check with the team before resubmitting." : err.message);
      }
    });
  
 submitBtn.disabled=false;
})();
