// Header background on scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.background = 'rgba(0, 0, 0, 0.98)';
    } else {
        header.style.background = 'rgba(0, 0, 0, 0.95)';
    }
});

// Menu items animation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.menu-item').forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(item);
});

// Form submission - инициализируется после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.reservation-form form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.username) {
                alert('Для бронирования необходимо войти в систему');
                window.location.href = 'auth.html';
                return;
            }
            
            const nameInput = form.querySelector('input[name="name"]');
            const phoneInput = form.querySelector('input[name="phone"]');
            const dateInput = form.querySelector('input[name="date"]');
            const timeInput = form.querySelector('input[name="time"]');
            const guestsSelect = form.querySelector('select[name="guests"]');
            
            if (!nameInput || !phoneInput || !dateInput || !timeInput || !guestsSelect) {
                alert('Ошибка: не найдены поля формы');
                return;
            }
            
            const data = {
                userId: user.userId,
                name: nameInput.value,
                phone: phoneInput.value,
                date: dateInput.value,
                time: timeInput.value,
                guests: guestsSelect.value
            };
            
            console.log('Отправляем данные:', data);
            
            try {
                let result;
                if (window.mockAPI) {
                    result = await window.mockAPI.createReservation(data);
                } else {
                    const response = await fetch('/api/reservations', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    result = await response.json();
                }
                
                console.log('Ответ сервера:', result);
                
                if (result.success) {
                    alert('Ваша бронь сохранена, с нетерпением ждём вас в гости');
                    form.reset();
                } else {
                    alert('Ошибка при бронировании: ' + (result.error || 'Неизвестная ошибка'));
                }
            } catch (error) {
                console.error('Ошибка:', error);
                alert('Ошибка подключения: ' + error.message);
            }
        });
    }
});

