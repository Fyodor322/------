// Загрузка гостей
async function loadGuests() {
    try {
        const response = await fetch('/api/guests');
        const guests = await response.json();
        displayGuests(guests);
    } catch (error) {
        console.error('Ошибка загрузки гостей:', error);
    }
}

// Отображение гостей
function displayGuests(guests) {
    const container = document.getElementById('guestsList');
    
    if (guests.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">Гостей пока нет</p>';
        return;
    }

    container.innerHTML = guests.map(guest => `
        <div class="guest-item">
            <div class="guest-info">
                <h4>${guest.name}</h4>
                <p><strong>Пользователь:</strong> ${guest.username || 'Не зарегистрирован'}</p>
                <p><strong>Телефон:</strong> ${guest.phone}</p>
            </div>
        </div>
    `).join('');
}

// Загрузка при старте
document.addEventListener('DOMContentLoaded', loadGuests);