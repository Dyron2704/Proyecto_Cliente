import { RatingsService } from "./classes/ratings.service";
import type { Rating } from "./interfaces/rating";
import { canOpenPage } from "./session";

const message =
  document.querySelector<HTMLParagraphElement>("#ratingsMessage")!;
const list = document.querySelector<HTMLElement>("#ratingsList")!;
const template =
  document.querySelector<HTMLTemplateElement>("#ratingTemplate")!;
const profileLink = document.querySelector<HTMLAnchorElement>("#profileLink")!;

function showRating(review: Rating): void {
  const card = template.content.cloneNode(true) as DocumentFragment;
  const reviewer = card.querySelector<HTMLAnchorElement>(".reviewer")!;
  reviewer.textContent = review.user.name;
  reviewer.href = `profile.html?id=${review.user.id}`;

  const product = card.querySelector<HTMLAnchorElement>(".product")!;
  product.textContent = review.product.title;
  product.href = `product-detail.html?id=${review.product.id}`;

  const score = review.rating;
  if (
    typeof score === "number" &&
    Number.isInteger(score) &&
    score >= 1 &&
    score <= 5
  ) {
    card.querySelector(".stars")!.textContent =
      "★".repeat(score) + "☆".repeat(5 - score);
    card.querySelector(".score")!.textContent = `${score}/5`;
  }

  card.querySelector(".comment")!.textContent = review.comment ?? "";
  list.append(card);
}

async function loadRatings(): Promise<void> {
  if (!(await canOpenPage(true))) return;

  const idParam = new URLSearchParams(window.location.search).get("id");
  const id = idParam === null ? undefined : Number(idParam);

  if (id !== undefined && (!Number.isSafeInteger(id) || id <= 0)) {
    message.textContent = "ID de usuario inválido.";
    return;
  }

  if (id !== undefined) profileLink.href = `profile.html?id=${id}`;

  try {
    const { ratings } = await new RatingsService().getReceived(id);
    ratings.forEach(showRating);
    message.textContent = ratings.length ? "" : "No reviews received yet.";
  } catch {
    message.textContent = "Could not load reviews. Please try again.";
  }
}

loadRatings().catch(console.error);
