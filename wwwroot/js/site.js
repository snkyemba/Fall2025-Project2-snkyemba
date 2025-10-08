// API credentials to be loaded from server
let API_KEY = '';
let SEARCH_ENGINE_ID = '';

// Background images array
const backgroundImages = [
    '/images/background1.jpg',
    '/images/background2.jpg',
    '/images/background3.jpg',
    '/images/background4.jpg'
];

let currentBgIndex = 0;

// Load API configuration from server
async function loadConfig() {
    try {
        const response = await fetch('/api/SearchConfig');
        const config = await response.json();
        API_KEY = config.apiKey;
        SEARCH_ENGINE_ID = config.searchEngineId;
    } catch (error) {
        console.error('Error loading configuration:', error);
        alert('Failed to load search configuration');
    }
}

// Initialize jQuery UI Dialog and load config
$(document).ready(async function () {
    // Load API credentials from server
    await loadConfig();

    $('#time').dialog({
        autoOpen: false,
        modal: true,
        width: 400,
        buttons: {
            'Close': function () {
                $(this).dialog('close');
            }
        }
    });

    // Allow search on Enter key
    $('#query').keypress(function (e) {
        if (e.which === 13) {
            $('#searchBtn').click();
        }
    });
});

// Function to change background image
$('#searchEngineName').click(function () {
    currentBgIndex = (currentBgIndex + 1) % backgroundImages.length;
    $('body').css('background-image', `url('${backgroundImages[currentBgIndex]}')`);
});

// Function to perform search
$('#searchBtn').click(async function () {
    const query = $('#query').val().trim();

    if (!query) {
        alert('Please enter a search query');
        return;
    }

    if (!API_KEY || !SEARCH_ENGINE_ID) {
        alert('Search configuration not loaded. Please refresh the page.');
        return;
    }

    // Show loading message
    $('#searchResults').html('<div class="loading">Searching...</div>');
    $('#searchResults').removeClass('show').css('visibility', 'visible').addClass('show');

    try {
        const results = await performSearch(query);
        displayResults(results);
    } catch (error) {
        $('#searchResults').html('<div class="no-results">Error performing search. Please check your API credentials.</div>');
        console.error('Search error:', error);
    }
});

// Function to perform the actual search using Google API
async function performSearch(query) {
    const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Search failed');
    }

    const data = await response.json();
    return data;
}

// Function to display search results
function displayResults(data) {
    const resultsDiv = $('#searchResults');
    resultsDiv.empty();

    if (!data.items || data.items.length === 0) {
        resultsDiv.html('<div class="no-results">No results found. Try different keywords.</div>');
        return;
    }

    data.items.forEach(item => {
        const resultHtml = `
            <div class="search-result">
                <a href="${item.link}" class="result-title" target="_blank">${item.title}</a>
                <div class="result-link">${item.displayLink}</div>
                <div class="result-snippet">${item.snippet || 'No description available'}</div>
            </div>
        `;
        resultsDiv.append(resultHtml);
    });

    resultsDiv.addClass('show');
}

// Function to show current time in dialog
$('#timeBtn').click(function () {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;

    $('#time').text(timeString);
    $('#time').css('visibility', 'visible');
    $('#time').dialog('open');
});

// I'm Feeling Lucky button
$('#luckyBtn').click(async function () {
    const query = $('#query').val().trim();

    if (!query) {
        alert('Please enter a search query');
        return;
    }

    if (!API_KEY || !SEARCH_ENGINE_ID) {
        alert('Search configuration not loaded. Please refresh the page.');
        return;
    }

    try {
        const results = await performSearch(query);

        if (results.items && results.items.length > 0) {
            // Open first result in new tab
            window.open(results.items[0].link, '_blank');
        } else {
            alert('No results found');
        }
    } catch (error) {
        alert('Error performing search. Please check your API credentials.');
        console.error('Lucky search error:', error);
    }
});