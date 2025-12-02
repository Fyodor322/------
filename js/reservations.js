// Загрузка броней
async function loadReservations() {
    try {
        const response = await fetch('/api/reservations');
        const reservations = await response.json();
        displayReservations(reservations);
    } catch (error) {
        console.error('Ошибка загрузки броней:', error);
    }
}

// Отображение броней
function displayReservations(reservations) {
    const container = document.getElementById('reservationsList');
    
    if (reservations.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">Броней пока нет</p>';
        return;
    }

    container.innerHTML = reservations.map(reservation => `
        <div class="reservation-item">
            <div class="reservation-info">
                <h4>${reservation.name}</h4>
                <p><strong>Пользователь:</strong> ${reservation.username || 'Не указан'}</p>
                <p><strong>Телефон:</strong> ${reservation.phone}</p>
                <p><strong>Дата:</strong> ${reservation.date}</p>
                <p><strong>Время:</strong> ${reservation.time}</p>
                <p><strong>Гостей:</strong> ${reservation.guests_count}</p>
                <p><strong>Создано:</strong> ${new Date(reservation.created_at).toLocaleString('ru-RU')}</p>
            </div>
        </div>
    `).join('');
}

// Загрузка при старте
document.addEventListener('DOMContentLoaded', loadReservations);