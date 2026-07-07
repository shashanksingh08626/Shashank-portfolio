const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");

form.addEventListener("submit", function (e) {

    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Sending...
    `;

    setTimeout(() => {

        submitBtn.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            Message Sent
        `;

        form.reset();

        setTimeout(() => {

            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                Send Message
                <i class="fa-solid fa-paper-plane"></i>
            `;

        }, 2000);

    }, 2000);

});