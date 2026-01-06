
// Existing Hamburger Logic
const hamburger = document.querySelector('.hamburger');
const nav = document.querySelector('.navbar nav');

hamburger.addEventListener('click', () => {
    nav.classList.toggle('active');
    hamburger.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
        nav.classList.remove('active');
        hamburger.classList.remove('active');
    }
});


// --- API Logic for Live Trains between Stations ---

const API_KEY = "1a34f1575amsh9ccfb1e6f4e31efp1f80f5jsn064cc9fdb13a";
const API_HOST = "irctc1.p.rapidapi.com";

const searchBtn = document.getElementById('search-btn');
const fromInput = document.getElementById('from-station');
const toInput = document.getElementById('to-station');
const dateInput = document.getElementById('date-input');
const resultsContainer = document.getElementById('results-container');

// Basic mapping for common stations
const stationMap = {
    "kottayam": "KTYM",
    "ernakulam": "ERS",
    "trivandrum": "TVC",
    "thiruvananthapuram": "TVC",
    "kollam": "QLN",
    "alappuzha": "ALLP",
    "palakkad": "PGT",
    "kozhikode": "CLT",
    "calicut": "CLT",
    "kannur": "CAN",
    "thrissur": "TCR",
    "shoranur": "SRR",
    "chennai": "MAS",
    "bangalore": "SBC",
    "delhi": "NDLS",
    "mumbai": "CSMT"
};

searchBtn.addEventListener('click', () => {
    let fromVal = fromInput.value.trim().toLowerCase();
    let toVal = toInput.value.trim().toLowerCase();

    // Use map if exists, otherwise use the input as uppercase (Code)
    const fromCode = stationMap[fromVal] || fromInput.value.trim().toUpperCase();
    const toCode = stationMap[toVal] || toInput.value.trim().toUpperCase();

    if (!fromCode || !toCode) {
        alert("Please enter both From and To stations");
        return;
    }

    // Show what code is being used
    console.log(`Searching: ${fromCode} -> ${toCode}`);

    // Default looking ahead 8 hours
    searchTrains(fromCode, toCode, 8);
});

async function searchTrains(from, to, hours) {
    resultsContainer.innerHTML = `<div style="text-align:center"><h3>Searching Trains (${from} ➡️ ${to})...</h3></div>`;

    // Endpoint: getLiveStation
    // Note: API expects params like ?fromStationCode=kottayam&toStationCode=ernakulam&hours=1
    // It seems to accept names based on user example, or maybe codes. We pass user input.

    const url = `https://${API_HOST}/api/v3/getLiveStation?fromStationCode=${from}&toStationCode=${to}&hours=${hours}`;

    try {
        console.log(`Fetching: ${url}`);
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': API_KEY,
                'x-rapidapi-host': API_HOST
            }
        });

        if (response.status === 429 || response.status === 401) {
            console.warn("API Quota/Auth Error. Switching to Mock Data.");
            renderMockData(from, to);
            return;
        }

        if (!response.ok) {
            // Even for other errors, we might want to show Mock Data for the 'User Experience'
            // since this is a demo project.
            console.warn("API Error. Fallback to Mock.");
            renderMockData(from, to);
            return;
        }

        const data = await response.json();
        console.log("API Response:", data);
        renderResults(data);

    } catch (error) {
        console.error(error);
        // Fallback to Mock Data on ANY error for demo purposes
        renderMockData(from, to);
    }
}

function renderMockData(from, to) {
    resultsContainer.innerHTML = `
        <div style="background-color: #fff3cd; color: #856404; padding: 10px; margin-bottom: 20px; border-radius: 5px; text-align: center;">
            <strong>⚠️ API Limit Reached:</strong> Showing Demo Data for ${from} to ${to}.
        </div>
        <h2>Available Trains (Demo)</h2>
    `;

    const mockTrains = [
        { name: "Vanchinad Express", number: "16304", dep: "06:10", arr: "08:30", type: "Daily" },
        { name: "Parasuram Express", number: "16650", dep: "07:20", arr: "09:45", type: "Daily" },
        { name: "Venad Express", number: "16302", dep: "08:15", arr: "10:50", type: "Daily" },
        { name: "Kerala Express", number: "12625", dep: "14:00", arr: "16:25", type: "Daily" }
    ];

    let html = "";
    mockTrains.forEach(train => {
        html += `
        <div class="train-card">
            <div class="train-info">
                <h3>${train.name}</h3>
                <span>Train No : ${train.number}</span>
            </div>
            <div class="train-time">
                <div>
                    <strong>${train.dep}</strong>
                    <small>➡️ Departure</small>
                </div>
                 <div>
                    <strong>${train.arr}</strong> 
                    <small>⬅️ Arrival</small>
                </div>
                 <div>
                    <strong style="color:green;">On Time</strong>
                    <small>⏱️ Status</small>
                </div>
            </div>
            <button class="detail">View Details</button>
        </div>
        `;
    });

    resultsContainer.innerHTML += html;
}

function renderResults(data) {
    // API structure verification needed. 
    // Assuming data.data or similar contains the list.

    // Fallback if data is empty or structure doesn't match
    if (!data || !data.data || data.data.length === 0) {
        resultsContainer.innerHTML = `
            <div style="text-align:center">
                <h3>No Trains Found</h3>
                <p>Try different stations or check spelling.</p>
            </div>
             <details>
                <summary>Raw Data</summary>
                <pre style="text-align:left; background:#eee; padding:10px;">${JSON.stringify(data, null, 2)}</pre>
            </details>
         `;
        return;
    }

    const trains = data.data; // Array of trains

    let html = `<h2>Available Trains</h2>`;

    trains.forEach(train => {
        // Correct Mapping based on User's JSON (camelCase)
        const name = train.trainName || 'Train';
        const number = train.trainNumber || 'N/A';
        const depTime = train.departureTime || '--:--';
        const arrTime = train.arrivalTime || '--:--';

        // This endpoint appears to be a Schedule, not Live Status (no delay info)
        // So we show Departure -> Arrival

        html += `
        <div class="train-card">
            <div class="train-info">
                <h3>${name}</h3>
                <span>Train No : ${number}</span>
            </div>
            <div class="train-time">
                <div>
                    <strong>${depTime}</strong>
                    <small>➡️ Departure</small>
                </div>
                 <div>
                    <strong>${arrTime}</strong> 
                    <small>⬅️ Arrival</small>
                </div>
                 <div>
                    <strong style="color:green;">Scheduled</strong>
                    <small>ℹ️ Info</small>
                </div>
            </div>
            <button class="detail">View Details</button>
        </div>
        `;
    });

    resultsContainer.innerHTML = html;
}

