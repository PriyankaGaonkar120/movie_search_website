# 🎬 CineFind – Movie Search Website

Ever wondered what to watch next? **CineFind** is a simple movie discovery website that helps users search for movies and explore their details in one place.

I built this project using HTML, CSS and vanilla JavaScript to get hands-on experience with API integration, asynchronous JavaScript, DOM manipulation and responsive web design.

The website uses the OMDb API to fetch real movie information whenever a user searches for a title.

## ✨ Features

Here are some of the things you can do with CineFind:

- **Search Movies:** Find movies by entering their titles using the search bar.
- **Live Search:** Search suggestions are triggered automatically after the user stops typing.
- **Movie Cards:** View movie posters, release years and short descriptions.
- **Movie Details:** Click on any movie to explore its plot, genre, director, cast, runtime and IMDb rating.
- **Loading Animation:** A loading indicator appears while movie information is being fetched.
- **Error Handling:** Displays helpful messages for invalid searches, API errors and network issues.
- **Responsive Design:** Works across desktop, tablet and mobile screens.
- **Interactive UI:** Includes hover effects, smooth transitions and animated elements.

## 🛠️ Technologies Used

I kept the project simple and avoided frontend frameworks so I could understand how things work behind the scenes.

| Technology | How I used it |
|---|---|
| HTML5 | Created the structure of the website |
| CSS3 | Designed the interface, animations and responsive layout |
| JavaScript | Implemented search functionality and dynamic content |
| Fetch API | Retrieved movie information from OMDb |
| Async/Await | Handled asynchronous API requests |
| DOM Manipulation | Dynamically displayed movie cards and details |
| OMDb API | Provided movie information |
| Git & GitHub | Managed project versions |

## 📁 Project Structure

```text
movie-search-website/
│
├── index.html       # Main website structure
├── style.css        # Styling and animations
├── script.js        # Search logic and API integration
├── config.js        # API key configuration
├── .gitignore       # Excludes sensitive local files
└── README.md        # Project documentation
```

## 🚀 Getting Started

Want to run CineFind on your computer? Follow these steps.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/movie-search-website.git
```

### 2. Navigate to the project folder

```bash
cd movie-search-website
```

### 3. Get an OMDb API key

Visit [OMDb API](https://www.omdbapi.com/apikey.aspx) and register for a free API key.

Follow the email activation instructions if required.

### 4. Configure your API key

Open `config.js` and add your API key:

```javascript
window.OMDB_API_KEY = "18a745dd";
```

**Note:** The `config.js` file is excluded from Git using `.gitignore`. You'll need to create this file locally after cloning the repository.

### 5. Run the project

You can use the Live Server extension in VS Code.

Alternatively, run:

```bash
python -m http.server 5500
```

Open your browser and visit:

```text
http://localhost:5500
```

That's it! Search for your favourite movies and explore their details.

## 📸 Screenshots

Here are some screenshots of the project.

### Home Page

![Home Page](screenshots/home.png)

### Movie Search Results

![Search Results](screenshots/search-results.png)

### Movie Details

![Movie Details](screenshots/movie-details.png)

## 🧠 What I Learned

Building CineFind helped me understand several important frontend development concepts.

Some of the things I learned while working on this project:

- How to make API requests using JavaScript Fetch API.
- How `async` and `await` work when handling asynchronous operations.
- How to read and process JSON responses.
- How to dynamically create and update HTML elements using JavaScript.
- How to handle API errors and missing data.
- How to implement search functionality with debouncing.
- How to create responsive layouts using CSS Grid and Flexbox.
- How to organize a frontend project into separate files.
- How to use Git for version control.

One interesting part was handling movie posters and descriptions that might not be available in the API response.

## 🔍 Debugging

During development, browser DevTools were useful for identifying and fixing issues.

A few useful debugging techniques:

- **Console:** Check JavaScript errors and debug messages.
- **Network:** Inspect API requests, responses and HTTP status codes.
- **Elements:** Inspect HTML elements and experiment with CSS properties.
- **Responsive Mode:** Test the layout on different screen sizes.

## 🔮 Future Improvements

There are a few features I'd like to explore and add in future versions:

- Save favourite movies using localStorage.
- Add pagination to display more search results.
- Filter movies by release year and type.
- Maintain a history of recently searched movies.
- Add movie sorting functionality.

## 🙌 Acknowledgements

Movie information is provided by the [OMDb API](https://www.omdbapi.com/).

This project was built as part of my journey to improve my frontend development and JavaScript skills.

---

**Thanks for checking out CineFind!** ⭐