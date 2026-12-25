import { email } from "./content.js";
// Shared closing section for all three views.
export const working = /* HTML */ `<section id="working">
  <h2>Working on</h2>
  <p>MSc Artificial Intelligence · Dublin Business School · 2026–27</p>
  <article>
    <strong>01 &nbsp; / &nbsp; In progress</strong>
    <div>
      <h3>Portfolio V2</h3>
      <p>
        I’m building two ways to explore my work. Recruiters can match skills to
        projects, and developers can inspect how each project works.
      </p>
      <a href="index.html#skills" class="pill">Explore skills →</a>
    </div>
  </article>
  <article>
    <strong>02 &nbsp; / &nbsp; In progress</strong>
    <div>
      <h3>Weather and rail delays</h3>
      <p>
        I’m analysing how weather relates to rail delays using train movements
        and weather observations.
      </p>
      <a
        class="pill accent"
        href="project.html?id=weather&from=${document.body.dataset.page}"
        >See the project<span data-icon="arrow-up-right"></span
      ></a>
    </div>
  </article>
  <div class="contact-note">
    <h2><em>Let’s talk.</em></h2>
    <p>
      I’m looking for AI, data and software roles in Ireland. I’d also love to
      join the Give(a)Go hackathon community.
    </p>
  </div>
</section>`;

export const footer = /* HTML */ `<footer class="contact-footer">
  <a class="pill accent" href="mailto:${email}" aria-label="Email ${email}">
    <span class="footer-email">${email} ↗</span>
    <span class="footer-email-short">Email ↗</span>
  </a>
  <a class="pill" href="https://github.com/Arin0005">GitHub ↗</a>
  <a class="pill" href="https://linkedin.com/in/arin-thamke">LinkedIn ↗</a>
</footer>`;
