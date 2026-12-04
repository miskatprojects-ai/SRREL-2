/* =========================================
   UI & LOGIC
   ========================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const state = {
    page: 'landing',
    profile: null,
    bookings: [],
    services: [],
    mobileMenuOpen: false
};

// --- UTILS ---
const toast = (msg, type = 'success') => {
    const c = { success: 'bg-success', error: 'bg-danger', info: 'bg-ink' };
    const el = document.createElement('div');
    el.className = `${c[type]} text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium animate-slideDown`;
    el.textContent = msg;
    $('#toast-root').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3000);
};

const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); const ampm = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${ampm}`; };

const openModal = (html) => {
    $('#modal-root').innerHTML = `
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div class="absolute inset-0 modal-backdrop" onclick="closeModal()"></div>
            <div class="relative w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl animate-scaleIn max-h-[90vh] overflow-y-auto">${html}</div>
        </div>`;
};
window.closeModal = () => { $('#modal-root').innerHTML = ''; };

// --- LOGO SVG ---
const logoSVG = `<svg width="120" height="32" viewBox="0 0 150 40" fill="none"><path d="M10 20H30M35 10L45 20H90M95 20H120L130 30M100 20H105" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="20" r="4" fill="#0F172A"/><text x="10" y="35" font-family="Inter" font-weight="900" font-size="28" fill="#0F172A" letter-spacing="-1">SRREL</text></svg>`;

// --- INIT ---
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(async () => {
        $('#loader-screen').classList.add('hidden');
        $('#app').classList.remove('opacity-0');
        await bootstrap();
    }, 1500);
});

async function bootstrap() {
    const session = await apiService.getSession();
    if (!session) {
        state.page = 'landing';
        renderLanding();
    } else {
        state.profile = (await apiService.getProfile()).data;
        state.bookings = (await apiService.getBookings()).data;
        state.services = (await apiService.getServices()).data;
        state.page = 'overview';
        renderDashboard();
    }
}

// --- AUTHENTICATION ACTIONS ---
async function handleLogin() {
    await apiService.login();
    toast('Logged in successfully');
    bootstrap();
}
async function handleLogout() {
    await apiService.logout();
    toast('Logged out', 'info');
    bootstrap();
}

// --- RENDER: LANDING PAGE ---
function renderLanding() {
    $('#app').innerHTML = `
        <div class="min-h-screen flex flex-col animate-fadeIn">
            <nav class="border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur z-40">
                <div class="cursor-pointer">${logoSVG}</div>
                <div class="flex items-center gap-4">
                    <button onclick="handleLogin()" class="text-sm font-semibold text-slate-600 hover:text-ink transition">Log In</button>
                    <button onclick="handleLogin()" class="text-sm font-semibold bg-brand text-white px-5 py-2.5 rounded-lg hover:opacity-90 transition shadow-sm">Sign Up Free</button>
                </div>
            </nav>
            <section class="flex-1 max-w-4xl w-full mx-auto px-6 pt-24 pb-20 text-center">
                <h1 class="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 animate-fadeInUp delay-1">
                    Your bookings,<br><span class="text-brand">finally simple.</span>
                </h1>
                <p class="text-lg text-slate-500 mb-10 animate-fadeInUp delay-2">
                    A lightweight booking platform for freelancers. Share your link, manage your schedule, and grow your business.
                </p>
                <button onclick="handleLogin()" class="inline-flex items-center gap-3 bg-ink text-white px-8 py-4 rounded-xl font-semibold hover:opacity-90 transition shadow-lg animate-fadeInUp delay-3">
                    Continue with Google
                </button>
            </section>
            <footer class="border-t border-border bg-surface py-8 text-center text-sm text-slate-500">
                © ${new Date().getFullYear()} SRREL Software. All rights reserved.
            </footer>
        </div>`;
}

// --- RENDER: DASHBOARD SHELL ---
function renderDashboard() {
    $('#app').innerHTML = `
        <div class="min-h-screen flex bg-surface animate-fadeIn">
            <!-- Mobile Sidebar Overlay -->
            <div id="sidebar-overlay" onclick="toggleSidebar()" class="fixed inset-0 bg-black/40 z-40 hidden md:hidden"></div>

            <!-- Sidebar -->
            <aside id="sidebar" class="fixed md:static z-50 inset-y-0 left-0 w-64 bg-white border-r border-border flex flex-col -translate-x-full md:translate-x-0 transition-transform duration-300">
                <div class="px-6 py-5 border-b border-border flex items-center">${logoSVG}</div>
                <nav class="flex-1 p-3 space-y-1">
                    ${['overview|Overview|📊', 'calendar|Calendar|📅', 'bookings|Bookings|🗂️', 'services|Services|🧾', 'link|Booking Link|🔗'].map(item => {
                        const [id, label, icon] = item.split('|');
                        return `<button onclick="go('${id}')" class="nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-surface transition" data-nav="${id}">
                            <span>${icon}</span> ${label}
                        </button>`;
                    }).join('')}
                </nav>
                <div class="p-4 border-t border-border">
                    <button onclick="handleLogout()" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 transition">
                        <span>↩️</span> Logout
                    </button>
                </div>
            </aside>

            <!-- Main Content Area -->
            <div class="flex-1 flex flex-col h-screen overflow-hidden w-full">
                <header class="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-border px-4 md:px-8 py-4 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <button onclick="toggleSidebar()" class="md:hidden p-2 rounded-lg hover:bg-surface text-xl">☰</button>
                        <h2 id="page-title" class="font-bold text-lg">Overview</h2>
                    </div>
                    <div class="flex items-center gap-4">
                        <button onclick="openBookingModal()" class="hidden sm:flex bg-brand text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition shadow-sm">+ New Booking</button>
                        <div class="flex items-center gap-2 pl-4 border-l border-border">
                            <div class="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center font-bold text-sm">${state.profile?.avatar}</div>
                            <div class="hidden sm:block text-sm font-semibold">${state.profile?.name}</div>
                        </div>
                    </div>
                </header>
                <main id="page-content" class="p-4 md:p-8 flex-1 overflow-y-auto w-full"></main>
            </div>
        </div>`;
    go('overview');
}

// --- NAVIGATION & MOBILE ---
window.toggleSidebar = () => {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    $('#sidebar').classList.toggle('-translate-x-full', !state.mobileMenuOpen);
    $('#sidebar-overlay').classList.toggle('hidden', !state.mobileMenuOpen);
};

window.go = (page) => {
    state.page = page;
    if (state.mobileMenuOpen) toggleSidebar(); // Close sidebar on mobile after clicking
    
    // Update active menu state
    $$('.nav-btn').forEach(b => {
        const active = b.dataset.nav === page;
        b.classList.toggle('bg-brand', active); 
        b.classList.toggle('text-white', active); 
        b.classList.toggle('text-slate-600', !active);
    });

    const titles = { overview: 'Overview', calendar: 'Calendar', bookings: 'Bookings', services: 'Services', link: 'Booking Link' };
    $('#page-title').textContent = titles[page] || page;

    // Render Content
    const c = $('#page-content');
    c.classList.remove('animate-fadeInUp'); void c.offsetWidth; c.classList.add('animate-fadeInUp');
    
    if (page === 'overview') c.innerHTML = getOverviewHTML();
    if (page === 'calendar') c.innerHTML = getCalendarHTML();
    if (page === 'bookings') c.innerHTML = getBookingsHTML();
    if (page === 'services') c.innerHTML = getServicesHTML();
    if (page === 'link') c.innerHTML = getLinkHTML();
};

// --- PAGE: OVERVIEW ---
function getOverviewHTML() {
    const today = new Date().toISOString().split('T')[0];
    const earnings = state.bookings.reduce((s, b) => s + (b.status === 'confirmed' ? b.amount : 0), 0);
    
    return `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            ${[
                { label: "Today's Bookings", val: state.bookings.filter(b => b.date === today && b.status !== 'cancelled').length, color: 'text-brand' },
                { label: 'Total Earnings', val: '$${earnings}', color: 'text-ink' },
                { label: 'Pending Requests', val: state.bookings.filter(b => b.status === 'pending').length, color: 'text-amber-600' },
                { label: 'Active Services', val: state.services.length, color: 'text-emerald-600' }
            ].map(c => `
                <div class="bg-white border border-border rounded-2xl p-5 hover:shadow-md transition">
                    <div class="text-xs font-medium text-slate-500 mb-1">${c.label}</div>
                    <div class="text-3xl font-extrabold ${c.color}">${c.val}</div>
                </div>
            `).join('')}
        </div>

        <div class="bg-white border border-border rounded-2xl overflow-hidden">
            <div class="px-5 py-4 border-b border-border"><h3 class="font-bold">Upcoming Bookings</h3></div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-surface text-slate-500 text-xs uppercase">
                        <tr><th class="px-5 py-3">Client</th><th class="px-5 py-3">Date</th><th class="px-5 py-3">Time</th><th class="px-5 py-3">Status</th></tr>
                    </thead>
                    <tbody>
                        ${state.bookings.map(b => `
                            <tr class="border-t border-border hover:bg-surface/50">
                                <td class="px-5 py-4 font-medium">${b.client}</td>
                                <td class="px-5 py-4 text-slate-600">${fmtDate(b.date)}</td>
                                <td class="px-5 py-4 text-slate-600">${fmtTime(b.time)}</td>
                                <td class="px-5 py-4">
                                    <span class="px-2 py-1 rounded-full text-xs font-semibold border ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}">${b.status}</span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}

// --- PAGE: BOOKINGS (Full List with Actions) ---
function getBookingsHTML() {
    return `
        <div class="bg-white border border-border rounded-2xl overflow-hidden">
            <div class="px-5 py-4 border-b border-border flex justify-between items-center">
                <h3 class="font-bold">All Bookings</h3>
                <span class="text-xs text-slate-500">${state.bookings.length} total</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-surface text-slate-500 text-xs uppercase">
                        <tr><th class="px-5 py-3">Client</th><th class="px-5 py-3">Service</th><th class="px-5 py-3">Date</th><th class="px-5 py-3">Status</th><th class="px-5 py-3 text-right">Actions</th></tr>
                    </thead>
                    <tbody>
                        ${state.bookings.length === 0 ? '<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400">No bookings found.</td></tr>' : state.bookings.map(b => {
                            const svc = state.services.find(s => s.id === b.serviceId);
                            return `
                            <tr class="border-t border-border hover:bg-surface/50">
                                <td class="px-5 py-4 font-medium">${b.client}</td>
                                <td class="px-5 py-4 text-slate-600">${svc ? svc.name : 'Custom'}</td>
                                <td class="px-5 py-4 text-slate-600">${fmtDate(b.date)} <br><span class="text-xs">${fmtTime(b.time)}</span></td>
                                <td class="px-5 py-4">
                                    <span class="px-2 py-1 rounded-full text-xs font-semibold border ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : b.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'}">${b.status}</span>
                                </td>
                                <td class="px-5 py-4 text-right whitespace-nowrap">
                                    ${b.status === 'pending' ? `<button onclick="confirmBooking('${b.id}')" class="text-emerald-600 font-semibold hover:underline mr-3">Confirm</button>` : ''}
                                    <button onclick="deleteBooking('${b.id}')" class="text-danger font-semibold hover:underline">Delete</button>
                                </td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}

// --- PAGE: CALENDAR ---
function getCalendarHTML() {
    const m = new Date().getMonth(), y = new Date().getFullYear();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const monthName = new Date(y, m).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const bookingsByDate = {};
    state.bookings.forEach(b => { if (b.status !== 'cancelled') (bookingsByDate[b.date] ||= []).push(b); });

    let cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        cells.push({ d, iso, bookings: bookingsByDate[iso] || [] });
    }

    return `
        <div class="mb-6"><h3 class="font-bold text-xl">${monthName}</h3></div>
        <div class="bg-white border border-border rounded-2xl p-4 overflow-x-auto">
            <div class="min-w-[600px]">
                <div class="grid grid-cols-7 gap-2 mb-2">
                    ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<div class="text-center text-xs font-semibold text-slate-400 py-1">${d}</div>`).join('')}
                </div>
                <div class="grid grid-cols-7 gap-2">
                    ${cells.map(c => {
                        if (!c) return `<div class="aspect-square"></div>`;
                        const booked = c.bookings.length > 0;
                        return `
                            <div class="aspect-square rounded-xl border border-border p-2 ${booked ? 'bg-red-50 border-red-200' : 'bg-emerald-50/30 border-emerald-100'}">
                                <div class="text-sm ${booked ? 'text-red-600' : 'text-emerald-700'} font-bold">${c.d}</div>
                                ${booked ? `<div class="mt-1 text-[10px] md:text-xs text-red-700 truncate">${c.bookings.length} booked</div>` : `<div class="mt-1 text-[10px] md:text-xs text-emerald-600">Free</div>`}
                            </div>`;
                    }).join('')}
                </div>
            </div>
        </div>`;
}

// --- PAGE: SERVICES ---
function getServicesHTML() {
    return `
        <div class="mb-6 flex justify-between items-center">
            <h3 class="font-bold text-xl">Your Services</h3>
            <button onclick="openServiceModal()" class="bg-brand text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition shadow-sm">+ Add Service</button>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${state.services.map(s => `
                <div class="bg-white border border-border rounded-2xl p-5 hover:shadow-md transition relative">
                    <div class="flex justify-between items-start mb-4">
                        <div class="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl" style="background:${s.color}">${s.name[0]}</div>
                        <div class="text-right">
                            <div class="font-bold text-lg">${s.price === 0 ? 'Free' : '$' + s.price}</div>
                            <div class="text-xs text-slate-500">${s.duration} min</div>
                        </div>
                    </div>
                    <div class="font-bold text-slate-800 mb-4">${s.name}</div>
                    <button onclick="deleteService('${s.id}')" class="w-full py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition">Delete Service</button>
                </div>
            `).join('')}
        </div>`;
}

// --- PAGE: BOOKING LINK ---
function getLinkHTML() {
    const url = `https://srrel.app/book/${state.profile?.slug}`;
    return `
        <div class="max-w-2xl">
            <div class="bg-white border border-border rounded-2xl p-6 md:p-8 mb-6">
                <h3 class="font-bold text-xl mb-2">Your Public Booking Link</h3>
                <p class="text-sm text-slate-500 mb-6">Share this single URL with clients. They can view your services and book instantly.</p>
                <div class="flex flex-col sm:flex-row gap-3">
                    <input readonly value="${url}" class="flex-1 border border-border rounded-xl px-4 py-3 text-sm bg-surface font-mono text-slate-600 outline-none" />
                    <button onclick="navigator.clipboard.writeText('${url}'); toast('Link copied to clipboard!');" class="bg-brand text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition shadow-sm">Copy Link</button>
                </div>
            </div>
            <div class="bg-white border border-border rounded-2xl p-6 md:p-8">
                <h3 class="font-bold text-lg mb-2">Client Preview</h3>
                <p class="text-sm text-slate-500 mb-4">This is how clients see your page when they open the link.</p>
                <button onclick="openPublicPreview()" class="w-full bg-ink text-white py-3 rounded-xl font-semibold hover:opacity-90 transition">👁️ Open Public Page Preview</button>
            </div>
        </div>`;
}

// --- ACTIONS & MODALS ---
window.confirmBooking = async (id) => {
    await apiService.updateBookingStatus(id, 'confirmed');
    state.bookings = (await apiService.getBookings()).data;
    go('bookings'); toast('Booking confirmed!');
};
window.deleteBooking = async (id) => {
    if (!confirm('Are you sure you want to delete this booking?')) return;
    await apiService.deleteBooking(id);
    state.bookings = (await apiService.getBookings()).data;
    go('bookings'); toast('Booking deleted', 'info');
};
window.deleteService = async (id) => {
    if (!confirm('Delete this service? Clients will no longer be able to book it.')) return;
    await apiService.deleteService(id);
    state.services = (await apiService.getServices()).data;
    go('services'); toast('Service deleted', 'info');
};

window.openBookingModal = () => {
    openModal(`
        <h3 class="font-bold text-xl mb-4">New Manual Booking</h3>
        <form id="booking-form" class="space-y-4">
            <div><label class="text-xs font-semibold text-slate-500">Client Name</label><input name="client" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" /></div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold text-slate-500">Date</label><input name="date" type="date" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label class="text-xs font-semibold text-slate-500">Time</label><input name="time" type="time" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" /></div>
            </div>
            <button type="submit" class="w-full bg-brand text-white py-3 rounded-lg font-bold mt-2">Create Booking</button>
        </form>
    `);
    $('#booking-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await apiService.createBooking({ client: fd.get('client'), date: fd.get('date'), time: fd.get('time'), amount: 0 });
        state.bookings = (await apiService.getBookings()).data;
        closeModal(); go('overview'); toast('Manual booking created!');
    });
};

window.openServiceModal = () => {
    openModal(`
        <h3 class="font-bold text-xl mb-4">Add New Service</h3>
        <form id="service-form" class="space-y-4">
            <div><label class="text-xs font-semibold text-slate-500">Service Name</label><input name="name" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" placeholder="e.g. 1-Hour Consultation" /></div>
            <div class="grid grid-cols-2 gap-3">
                <div><label class="text-xs font-semibold text-slate-500">Duration (mins)</label><input name="duration" type="number" value="30" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" /></div>
                <div><label class="text-xs font-semibold text-slate-500">Price ($)</label><input name="price" type="number" value="50" required class="w-full border border-border rounded-lg px-3 py-2 text-sm mt-1" /></div>
            </div>
            <button type="submit" class="w-full bg-brand text-white py-3 rounded-lg font-bold mt-2">Save Service</button>
        </form>
    `);
    $('#service-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await apiService.saveService({ name: fd.get('name'), duration: Number(fd.get('duration')), price: Number(fd.get('price')) });
        state.services = (await apiService.getServices()).data;
        closeModal(); go('services'); toast('Service added successfully!');
    });
};

window.openPublicPreview = () => {
    openModal(`
        <div class="text-center mb-6">
            <div class="w-16 h-16 rounded-full bg-brand text-white flex items-center justify-center text-2xl font-black mx-auto mb-3">${state.profile?.avatar}</div>
            <h3 class="font-bold text-xl">${state.profile?.name}</h3>
            <p class="text-sm text-slate-500">${state.profile?.tagline}</p>
        </div>
        <div class="space-y-3">
            <h4 class="font-semibold text-xs text-slate-400 uppercase tracking-wider">Select a Service</h4>
            ${state.services.map(s => `
                <div class="border border-border rounded-xl p-4 flex justify-between items-center hover:border-brand cursor-pointer transition">
                    <div>
                        <div class="font-bold text-slate-800">${s.name}</div>
                        <div class="text-xs text-slate-500">${s.duration} minutes</div>
                    </div>
                    <div class="font-bold text-brand">${s.price === 0 ? 'Free' : '$' + s.price}</div>
                </div>
            `).join('')}
        </div>
        <button onclick="closeModal()" class="w-full mt-6 bg-slate-100 text-slate-600 py-3 rounded-lg font-bold hover:bg-slate-200">Close Preview</button>
    `);
};
