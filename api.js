/* =========================================
   API SERVICE (Ready for Supabase Integration)
   ========================================= */

const apiService = (() => {
    // লোকাল স্টোরেজের কী (পরে এগুলো লাগবে না)
    const KEYS = { session: 'srrel_session', bookings: 'srrel_bookings', services: 'srrel_services', profile: 'srrel_profile' };
    
    const read = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
    const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const uid = () => 'bk_' + Math.random().toString(36).slice(2, 10);
    const delay = (ms = 200) => new Promise(r => setTimeout(r, ms));

    // ডেমো ডাটা লোড করা (রিয়েল অ্যাপে ডাটাবেস থেকে আসবে)
    function seedIfEmpty() {
        if (!localStorage.getItem(KEYS.services)) {
            write(KEYS.services, [
                { id: 'svc_1', name: '30-Min Strategy Call', duration: 30, price: 25, color: '#FF5E00' },
                { id: 'svc_2', name: '60-Min Deep Dive', duration: 60, price: 60, color: '#0F172A' },
                { id: 'svc_3', name: '15-Min Quick Intro', duration: 15, price: 0, color: '#10B981' }
            ]);
        }
        if (!localStorage.getItem(KEYS.bookings)) {
            const today = new Date();
            const d = (o) => { const t = new Date(today); t.setDate(t.getDate() + o); return t.toISOString().split('T')[0]; };
            write(KEYS.bookings, [
                { id: uid(), client: 'Ayesha Rahman', email: 'ayesha@example.com', date: d(0), time: '10:00', serviceId: 'svc_1', status: 'confirmed', amount: 25 },
                { id: uid(), client: 'Daniel Okafor', email: 'daniel@example.com', date: d(1), time: '14:30', serviceId: 'svc_2', status: 'pending', amount: 60 },
                { id: uid(), client: 'Mei Tanaka', email: 'mei@example.com', date: d(2), time: '09:00', serviceId: 'svc_1', status: 'pending', amount: 25 }
            ]);
        }
        if (!localStorage.getItem(KEYS.profile)) {
            write(KEYS.profile, { name: 'Rahim Hasan', email: 'rahim@srrel.com', avatar: 'RH', slug: 'rahim-hasan', tagline: 'Freelance Product Designer' });
        }
    }
    seedIfEmpty();

    return {
        // --- AUTHENTICATION ---
        async login() {
            // [Supabase] const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
            await delay(600);
            write(KEYS.session, { loggedInAt: Date.now() });
            return { error: null };
        },
        async logout() {
            // [Supabase] await supabase.auth.signOut();
            localStorage.removeItem(KEYS.session);
        },
        async getSession() {
            // [Supabase] const { data } = await supabase.auth.getSession(); return data.session;
            return read(KEYS.session, null);
        },

        // --- PROFILE ---
        async getProfile() {
            // [Supabase] const { data } = await supabase.from('profiles').select('*').single();
            await delay(100);
            return { data: read(KEYS.profile, null) };
        },

        // --- BOOKINGS ---
        async getBookings() {
            // [Supabase] const { data } = await supabase.from('bookings').select('*').order('date');
            await delay(150);
            return { data: read(KEYS.bookings, []) };
        },
        async createBooking(payload) {
            // [Supabase] await supabase.from('bookings').insert(payload);
            await delay(200);
            const b = read(KEYS.bookings, []);
            b.push({ id: uid(), status: 'confirmed', ...payload });
            write(KEYS.bookings, b);
            return { error: null };
        },
        async updateBookingStatus(id, status) {
            // [Supabase] await supabase.from('bookings').update({status}).eq('id', id);
            await delay(100);
            const b = read(KEYS.bookings, []);
            const i = b.findIndex(x => x.id === id);
            if (i > -1) { b[i].status = status; write(KEYS.bookings, b); }
            return { error: null };
        },
        async deleteBooking(id) {
            // [Supabase] await supabase.from('bookings').delete().eq('id', id);
            await delay(100);
            write(KEYS.bookings, read(KEYS.bookings, []).filter(x => x.id !== id));
            return { error: null };
        },

        // --- SERVICES ---
        async getServices() {
            // [Supabase] const { data } = await supabase.from('services').select('*');
            await delay(100);
            return { data: read(KEYS.services, []) };
        },
        async saveService(service) {
            // [Supabase] await supabase.from('services').upsert(service);
            await delay(150);
            let s = read(KEYS.services, []);
            if (service.id) {
                const i = s.findIndex(x => x.id === service.id);
                if (i > -1) s[i] = { ...s[i], ...service };
            } else {
                s.push({ id: 'svc_' + Math.random().toString(36).slice(2, 6), color: '#FF5E00', ...service });
            }
            write(KEYS.services, s);
            return { error: null };
        },
        async deleteService(id) {
            await delay(100);
            write(KEYS.services, read(KEYS.services, []).filter(x => x.id !== id));
            return { error: null };
        }
    };
})();
