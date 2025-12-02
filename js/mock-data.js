// Моковые данные для GitHub Pages
const mockDishes = [
    // Закуски
    { id: 1, name: 'БРУСКЕТТА С ТОМАТАМИ', description: 'Хрустящий хлеб, томаты, базилик, моцарелла', price: 420, category: 'appetizers', weight: '150г' },
    { id: 2, name: 'СЫРНАЯ ТАРЕЛКА', description: 'Ассорти европейских сыров с медом и орехами', price: 850, category: 'appetizers', weight: '200г' },
    // Салаты
    { id: 3, name: 'ЦЕЗАРЬ', description: 'Листья салата, куриная грудка, пармезан, соус Цезарь', price: 650, category: 'salads', weight: '250г' },
    { id: 4, name: 'ГРЕЧЕСКИЙ', description: 'Огурцы, помидоры, оливки, фета, оливковое масло', price: 580, category: 'salads', weight: '220г' },
    // Основные блюда
    { id: 5, name: 'СТЕЙК РИБАЙ', description: 'Говяжья вырезка, специи, сливочное масло', price: 1850, category: 'main-dishes', weight: '300г' },
    { id: 6, name: 'ЛОСОСЬ НА ГРИЛЕ', description: 'Свежий лосось, лимон, зелень', price: 1450, category: 'main-dishes', weight: '250г' },
    // Гарниры
    { id: 7, name: 'КАРТОФЕЛЬ ФРИ', description: 'Хрустящий картофель с солью и специями', price: 320, category: 'sides', weight: '200г' },
    { id: 8, name: 'ОВОЩИ НА ГРИЛЕ', description: 'Микс сезонных овощей на гриле', price: 380, category: 'sides', weight: '180г' },
    // Соусы
    { id: 9, name: 'СОУС БАРБЕКЮ', description: null, price: 120, category: 'sauces', weight: '50г' },
    { id: 10, name: 'ЧЕСНОЧНЫЙ СОУС', description: null, price: 100, category: 'sauces', weight: '50г' },
    // Алкогольные напитки
    { id: 11, name: 'МОХИТО КЛАССИЧЕСКИЙ', description: 'Белый ром, лайм, мята, содовая', price: 450, category: 'alcoholic', weight: '300мл' },
    { id: 12, name: 'ВИСКИ ДЖЕМЕСОН', description: null, price: 350, category: 'alcoholic', weight: '40мл' },
    // Безалкогольные напитки
    { id: 13, name: 'ЛИМОНАД', description: 'Свежий лимон, мята, содовая', price: 280, category: 'non-alcoholic', weight: '300мл' },
    { id: 14, name: 'КОФЕ ЭСПРЕССО', description: null, price: 180, category: 'non-alcoholic', weight: '30мл' }
];

// Моковые API функции
window.mockAPI = {
    async getDishes(category) {
        return category ? mockDishes.filter(dish => dish.category === category) : mockDishes;
    },
    
    async login(username, password) {
        if (username === 'admin' && password === 'admin') {
            return { success: true, role: 'admin', username: 'admin', userId: 1 };
        }
        return { success: true, role: 'guest', username: username, userId: Date.now() };
    },
    
    async register(username, password) {
        return { success: true, message: 'Регистрация успешна' };
    },
    
    async createReservation(data) {
        const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
        const reservation = { ...data, id: Date.now(), created_at: new Date().toISOString() };
        reservations.push(reservation);
        localStorage.setItem('reservations', JSON.stringify(reservations));
        return { success: true, id: reservation.id };
    },
    
    async getReservations() {
        return JSON.parse(localStorage.getItem('reservations') || '[]');
    }
};