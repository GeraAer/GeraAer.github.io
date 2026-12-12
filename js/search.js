async function searchOnChange(evt) {
  let searchQuery = evt.target.value;
  var inputEle = document.querySelectorAll("input#search");
  inputEle.forEach((element) => {
    element.value = searchQuery;
  });

  if (searchQuery !== "") {
    if (!window.searchJson) {
      window.searchJson = await fetch(evt.target.dataset.index || "/index.json").then((res) => res.json());
      if (searchQuery !== evt.target.value) return;
    }

    let searchResults = searchJson.filter((item) => {
      let res = false;
      if (item.title && item.description && item.content) {
        res =
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.content.toLowerCase().includes(searchQuery.toLowerCase());
      } else if (item.title && item.description) {
        res =
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      } else if (item.title && item.content) {
        res =
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.content.toLowerCase().includes(searchQuery.toLowerCase());
      } else if (item.description && item.content) {
        res =
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.content.toLowerCase().includes(searchQuery.toLowerCase());
      } else if (item.title) {
        res = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      } else if (item.description) {
        res = item.description
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      } else if (item.content) {
        res = item.content.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return res;
    });
    if (searchResults.length > 0) {
      const query = searchQuery.trim().toLowerCase();
      const rank = item => {
        const name = (item.title || "").toLowerCase();
        return name === query ? 2 : name.includes(query) ? 1 : 0;
      };
      searchResults.sort((a, b) => rank(b) - rank(a));
      let searchResultsHtml = "";
      searchResults.map((item) => {
        searchResultsHtml += `<div class="card">
                        <a href="${item.permalink}">
                            <div class="p-3">
                                <h5>${item.title}</h5>
                                <div>${item.description}</div>
                            </div>
                       </a>
                    </div>`;
      });
      document.getElementById("search-results").innerHTML = searchResultsHtml;
    } else {
      const message = document.createElement("p");
      message.className = "text-center py-3";
      message.textContent = evt.target.dataset.index === "/index.json"
        ? "没有找到与“" + searchQuery + "”相关的作品"
        : 'No results found for "' + searchQuery + '"';
      document.getElementById("search-results").replaceChildren(message);
    }
    alignSearchContent();
    document.getElementById("search-content").style.display = "block";
  } else {
    document.getElementById("search-content").style.display = "none";
    document.getElementById("search-results").innerHTML = "";
  }
}

function alignSearchContent() {
  const field = [...document.querySelectorAll("input#search")].find(input => input.value && input.getClientRects().length);
  const results = document.getElementById("search-content");
  if (!field) {
    if (results) results.style.display = "none";
    return;
  }
  const bounds = field.getBoundingClientRect();
  const width = Math.min(500, innerWidth - 2 * Math.min(bounds.left, 20));
  results.style.width = width + "px";
  results.style.top = bounds.bottom + window.scrollY + 8 + "px";
  results.style.left = Math.max(0, Math.min(bounds.left, innerWidth - width - 12)) + "px";
}

function resetSearch(e) {
  if (
    e.keyCode === 27 ||
    (e.target.id !== "search" &&
      e.target.closest("section#search-content") === null)
  ) {
    if (document.getElementById("search-results").innerHTML !== "") {
      document.getElementById("search-content").style.display = "none";
      document.getElementById("search-results").innerHTML = "";
      var inputEle = document.querySelectorAll("input#search");
      inputEle.forEach((element) => {
        element.value = "";
        element.blur();
      });
    }
  }
}

document.onkeyup = function (event) {
  switch (event.keyCode) {
    // ESC
    case 27:
      resetSearch(event);
      break;

    // ctrl + k
    case 75:
      if (event.ctrlKey) {
        const input = [...document.querySelectorAll("input#search")].find(field => field.getClientRects().length);
        if (input) input.focus();
        else {
          const menu = document.getElementById("navbarContent");
          menu?.addEventListener("shown.bs.collapse", () => menu.querySelector("#search")?.focus(), { once: true });
          document.querySelector("#profileHeader .navbar-toggler")?.click();
        }
      }
      break;
  }
};

window.addEventListener("keydown", function (e) {
  if (e.keyCode === 75 && e.ctrlKey) {
    e.preventDefault();
  }
});

// Close search on click outside and on resize
document.addEventListener("click", function (e) {
  resetSearch(e);
});
window.addEventListener("resize", function (e) {
  alignSearchContent();
});
