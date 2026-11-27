// CineFind - plain JavaScript + Fetch API (no frameworks).
const API_URL = "https://www.omdbapi.com/";
const PLACEHOLDER_POSTER = "https://placehold.co/400x600/171923/ffffff?text=No+Poster";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchButton = document.querySelector("#search-button");
const movieGrid = document.querySelector("#movie-grid");
const statusMessage = document.querySelector("#status");
const spinner = document.querySelector("#spinner");
const resultCount = document.querySelector("#result-count");
const movieDialog = document.querySelector("#movie-dialog");
const dialogContent = document.querySelector("#dialog-content");
const closeDialogButton = document.querySelector("#close-dialog");

let activeSearchController = null;
let searchTimer = null;

// Build an API URL without manually concatenating query parameters.
function buildApiUrl(parameters) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    apikey: window.OMDB_API_KEY,
    ...parameters
  }).toString();
  return url;
}

function showLoading(isLoading) {
  spinner.hidden = !isLoading;
  searchButton.disabled = isLoading;
}

function showError(message) {
  statusMessage.textContent = message;
  statusMessage.classList.remove("hidden");
  console.error("[CineFind]", message);
}

function clearResults() {
  movieGrid.replaceChildren();
  resultCount.textContent = "";
}

function makePoster(posterUrl, title) {
  const image = document.createElement("img");
  image.src = posterUrl && posterUrl !== "N/A" ? posterUrl : PLACEHOLDER_POSTER;
  image.alt = `Poster for ${title}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.src = PLACEHOLDER_POSTER;
  }, { once: true });
  return image;
}

function makeMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `View details for ${movie.Title}`);

  const poster = makePoster(movie.Poster, movie.Title);
  const content = document.createElement("div");
  content.className = "card-content";

  const title = document.createElement("h3");
  title.textContent = movie.Title;

  const year = document.createElement("p");
  year.className = "movie-year";
  year.textContent = movie.Year || "Year unavailable";

  const plot = document.createElement("p");
  plot.className = "movie-plot";
  plot.textContent = movie.Plot && movie.Plot !== "N/A"
    ? movie.Plot
    : "Plot details are not available.";

  const details = document.createElement("span");
  details.className = "details-link";
  details.textContent = "View details →";

  content.append(title, year, plot, details);
  card.append(poster, content);

  card.addEventListener("click", () => showMovieDetails(movie.imdbID));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showMovieDetails(movie.imdbID);
    }
  });

  return card;
}

// OMDb's search endpoint does not include plots. Fetch short details for
// each result so that the cards can display a synopsis as requested.
async function fetchMovieSummaries(searchResults, signal) {
  return Promise.all(searchResults.map(async (movie) => {
    try {
      const response = await fetch(buildApiUrl({
        i: movie.imdbID,
        plot: "short"
      }), { signal });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const details = await response.json();
      if (details.Response === "True") return { ...movie, Plot: details.Plot };
      console.warn("Could not load plot for:", movie.Title, details.Error);
      return movie;
    } catch (error) {
      if (error.name === "AbortError") throw error;
      console.error("Summary request failed for", movie.Title, error);
      return movie;
    }
  }));
}

function displayMovies(movies) {
  movieGrid.replaceChildren();
  const fragment = document.createDocumentFragment();
  movies.forEach((movie) => fragment.append(makeMovieCard(movie)));
  movieGrid.append(fragment);
  resultCount.textContent = `${movies.length} result${movies.length === 1 ? "" : "s"}`;
  statusMessage.classList.add("hidden");
  console.log(`Displayed ${movies.length} movie cards.`);
}

async function fetchMovies(searchTerm) {
  const term = searchTerm.trim();

  if (!term) {
    clearResults();
    showError("Please enter a movie title before searching.");
    return;
  }

  if (!window.OMDB_API_KEY || window.OMDB_API_KEY === "YOUR_OMDB_API_KEY") {
    clearResults();
    showError("API key missing. Add your key to config.js, then reload the page.");
    return;
  }

  // Cancel the previous search if the user starts another one.
  if (activeSearchController) activeSearchController.abort();
  activeSearchController = new AbortController();
  const { signal } = activeSearchController;

  clearResults();
  statusMessage.classList.add("hidden");
  showLoading(true);
  console.log("Searching OMDb for:", term);

  try {
    const response = await fetch(buildApiUrl({ s: term, type: "movie" }), { signal });
    if (!response.ok) {
      throw new Error(`The API returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    console.log("OMDb search response:", data);

    if (data.Response === "False") {
      const apiError = data.Error || "No results were returned.";
      if (apiError.toLowerCase().includes("invalid api key")) {
        throw new Error("Your OMDb API key is invalid. Check config.js.");
      }
      if (apiError.toLowerCase().includes("request limit")) {
        throw new Error("The OMDb daily request limit has been reached. Try again later.");
      }
      if (apiError.toLowerCase().includes("movie not found")) {
        showError("No movies found. Check the spelling or try another title.");
      } else {
        showError(apiError);
      }
      return;
    }

    if (!Array.isArray(data.Search) || data.Search.length === 0) {
      showError("No matching movies found. Try a different title.");
      return;
    }

    const moviesWithPlots = await fetchMovieSummaries(data.Search, signal);
    if (!signal.aborted) displayMovies(moviesWithPlots);
  } catch (error) {
    if (error.name === "AbortError") {
      console.log("Previous search cancelled.");
      return;
    }
    console.error("Movie search failed:", error);
    if (error instanceof TypeError) {
      showError("Network error. Check your internet connection and try again.");
    } else {
      showError(error.message || "Something went wrong. Please try again.");
    }
  } finally {
    if (!signal.aborted) showLoading(false);
  }
}

async function showMovieDetails(imdbID) {
  dialogContent.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "dialog-loading";
  loading.textContent = "Loading movie details...";
  dialogContent.append(loading);
  movieDialog.showModal();

  try {
    const response = await fetch(buildApiUrl({ i: imdbID, plot: "full" }));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const movie = await response.json();
    if (movie.Response === "False") throw new Error(movie.Error || "Details unavailable.");

    dialogContent.replaceChildren();
    const layout = document.createElement("div");
    layout.className = "details-layout";
    layout.append(makePoster(movie.Poster, movie.Title));

    const info = document.createElement("div");
    info.className = "details-info";
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = movie.Title;

    const year = document.createElement("p");
    year.className = "details-meta";
    year.textContent = `${movie.Year || "Year unknown"} · ${movie.Runtime || "Runtime N/A"}`;

    const rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = `★ IMDb ${movie.imdbRating && movie.imdbRating !== "N/A" ? movie.imdbRating : "Not rated"}`;

    info.append(title, year, rating);
    addDetail(info, "Plot", movie.Plot);
    addDetail(info, "Genre", movie.Genre);
    addDetail(info, "Director", movie.Director);
    addDetail(info, "Cast", movie.Actors);
    layout.append(info);
    dialogContent.append(layout);
  } catch (error) {
    console.error("Could not load movie details:", error);
    dialogContent.textContent = `Unable to load details: ${error.message}`;
  }
}

function addDetail(parent, label, value) {
  const paragraph = document.createElement("p");
  paragraph.className = "detail-row";
  const strong = document.createElement("strong");
  strong.textContent = `${label}: `;
  paragraph.append(strong, document.createTextNode(
    value && value !== "N/A" ? value : "Not available"
  ));
  parent.append(paragraph);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearTimeout(searchTimer);
  fetchMovies(searchInput.value);
});

// Debounced live search: wait 600ms after typing stops.
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  const term = searchInput.value.trim();
  if (term.length >= 3) {
    searchTimer = setTimeout(() => fetchMovies(term), 600);
  }
});

closeDialogButton.addEventListener("click", () => movieDialog.close());
movieDialog.addEventListener("click", (event) => {
  if (event.target === movieDialog) movieDialog.close();
});

console.log("CineFind loaded. Open DevTools Console/Network to inspect API calls.");
